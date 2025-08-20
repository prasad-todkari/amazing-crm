const { crmPool } = require('../libraries/database');
const { logMessage } = require('../libraries/logger');

const getAccessibleSite = async (userId, role) => {
    console.log(role, userId)
    if (role !== 'area manager' && role !== 'manager') return [];
    const siteRes = await crmPool.query(
        `SELECT distinct(site_id) FROM user_site_access WHERE users_id = $1`,
        [userId]
    );
    console.log(siteRes.rows)
    return siteRes.rows.map(row => row.site_id);
};

const getChecklistQuestionQuery = async (questionfor) => {

    try {
        const chklstName = await crmPool.query('select title from checklist_master WHERE chklst_id = $1', [questionfor.form])
        const chklstQuestions = await crmPool.query(`select q.chkque_id, q.sect_id, s.sect_name as Section, 
                q.question_text as Question, q.is_image_required as isImg_Require, q.score 
            from checklist_questions q
            left join checklist_sections s ON q.sect_id = s.sect_id
            WHERE q.chklst_id = $1 AND q.is_active = true
            ORDER BY q.sect_id, chkque_id`, [questionfor.form])
        return { title: chklstName.rows[0].title, questions: chklstQuestions.rows };
    } catch (error) {
        logMessage(`error while fetching data for ${questionfor.site}`, 'ERROR')
        throw new Error('Checklist data not found', error)
    }
}

const getChecklistDataQuery = async (user_id) => {
    try {
        const getchecklistoftheDay = await crmPool.query(`SELECT  
            s.site_id AS "siteId",
            s.site_name AS "siteName",

            json_build_object(
            'completed', COALESCE(opening.completed, false),
            'completedAt', opening.submitted_on,
            'id', 'v8aE1FXJqW'
            ) AS "openingChecklist",

            json_build_object(
            'completed', COALESCE(closing.completed, false),
            'completedAt', closing.submitted_on,
            'id', 'b6L7WfgjKn'
            ) AS "closingChecklist"

        FROM 
            public.sites s

        JOIN (
            SELECT DISTINCT ON (site_id) site_id
            FROM public.checklist_site_access
            WHERE users_id = $1
        ) csa ON s.site_id = csa.site_id

        LEFT JOIN (
            SELECT DISTINCT ON (ch.site_id)
                ch.site_id,
                true AS completed,
                ch.submitted_on
            FROM public.checklist_response_head ch
            WHERE ch.chklst_id = 'v8aE1FXJqW' 
            AND ch.site_id IS NOT NULL
            AND DATE(ch.submitted_on) = CURRENT_DATE
            ORDER BY ch.site_id, ch.submitted_on DESC
        ) opening ON s.site_id = opening.site_id

        LEFT JOIN (
            SELECT DISTINCT ON (ch.site_id)
                ch.site_id,
                true AS completed,
                ch.submitted_on
            FROM public.checklist_response_head ch
            WHERE ch.chklst_id = 'b6L7WfgjKn' 
            AND ch.site_id IS NOT NULL
            AND DATE(ch.submitted_on) = CURRENT_DATE
            ORDER BY ch.site_id, ch.submitted_on DESC
        ) closing ON s.site_id = closing.site_id

        WHERE s.isactive = true;
`, [user_id])
        return getchecklistoftheDay.rows
    } catch (error) {
        logMessage(`error while fetching details of filled checklist`, 'ERROR')
        throw new Error('Data not found', error)
    }
}

const addChecklistQuery = async (formId, siteId, totalScore, updatedResponses, user_id) => {
    try {
        const client = await crmPool.connect()
        try {
            await client.query("BEGIN");
            console.log("Inserting checklist response for site:", siteId);
            // Insert into response header
            const headResult = await client.query(`
                INSERT INTO checklist_response_head (chklst_id, site_id, total_score, submitted_by)
                VALUES ($1, $2, $3, $4)
            RETURNING response_id
            `, [formId, siteId, totalScore, user_id]);

            const respId = headResult.rows[0].response_id;

            for (const { chkque_id, response, imageUrl, sect_id, score } of updatedResponses) {
                await client.query(`
                    INSERT INTO checklist_response_questions
                    (response_id, chkque_id, sect_id, score, img_url, response)
                    VALUES ($1, $2, $3, $4, $5, $6)
                `, [respId, chkque_id, sect_id, score, imageUrl, response]);
            }

            await client.query("COMMIT");
            return respId;
        } catch (err) {
            await client.query("ROLLBACK");
            logMessage("Error while inserting data into checklist response table", "ERROR");
            throw new Error(`Data insertion failed for checklist responses: ${err.message}`);
        } finally {
            client.release();
        }
    } catch (error) {
        logMessage('Error while inserting data into checklist response table', 'ERROR')
        throw new Error(`data insertion failed for checklist responses: ${error.message}`)
    }
};

const fetchChecklistAnalytics = async () => {
    const query = `
    SELECT
            s.site_id AS "siteId",
            s.site_name AS "siteName",
            u.name AS "userName",
            u.users_id AS "userId",
            ch.chklst_id AS "checklistId",
            CASE
                WHEN ch.chklst_id = 'v8aE1FXJqW' THEN 'Opening'
                WHEN ch.chklst_id = 'b6L7WfgjKn' THEN 'Closing'
                ELSE 'Other'
            END AS "checklistType",
            DATE(ch.submitted_on) AS "submittedDate",
            TO_CHAR(ch.submitted_on, 'HH24:MI') AS "submittedTime"
        FROM
            public.checklist_response_head ch
        JOIN
            public.sites s ON s.site_id = ch.site_id
        JOIN
            public.users u ON u.users_id = ch.submitted_by
        JOIN
            public.checklist_site_access csa ON csa.site_id = s.site_id AND csa.users_id = u.users_id
        WHERE
		    ch.site_id IS NOT NULL
		    AND ch.chklst_id IN ('v8aE1FXJqW', 'b6L7WfgjKn')
		    AND DATE(ch.submitted_on) >= CURRENT_DATE - INTERVAL '5 days'
		    AND s.isactive = true
        GROUP BY
			s.site_id, s.site_name, u.name, u.users_id, ch.chklst_id, ch.submitted_on, ch.submitted_on
		ORDER BY
            s.site_name, u.name, ch.submitted_on
  `;
    try {
        const result = await crmPool.query(query);
        console.log(result.rows)
        return result.rows;
    } catch (error) {
        console.error('Error fetching analytics:', error);
        throw error;
    }
}

const cityWise = async () => {
    const query = `SELECT
            s.city,
            COUNT(DISTINCT s.site_id) AS total_sites,
            COUNT(DISTINCT crh.site_id) AS filled_sites
        FROM (
            SELECT DISTINCT site_id
            FROM checklist_site_access
        ) csa
        JOIN sites s ON s.site_id = csa.site_id
        LEFT JOIN checklist_response_head crh 
            ON crh.site_id = csa.site_id
            AND DATE(crh.submitted_on) = CURRENT_DATE
        WHERE
            s.isactive = true
        GROUP BY s.city
        ORDER BY s.city;`
    try {
        const result = await crmPool.query(query);
        return result.rows;
    } catch (error) {
        console.error('Error fetching analytics:', error);
        throw error;
    }
}

const siteTrend = async () => {
    const query = `SELECT
            TO_CHAR(submitted_on::date, 'YYYY-MM-DD') AS day,
            COUNT(*) AS filled_count
        FROM checklist_response_head
        WHERE submitted_on >= CURRENT_DATE - INTERVAL '6 days'
        GROUP BY day
        ORDER BY day;`
    try {
        const result = await crmPool.query(query);
        return result.rows;
    } catch (error) {
        console.error('Error fetching analytics:', error);
        throw error;
    }
}

const userWise = async () => {
    const query = `SELECT
            s.site_name,
            u.name AS user_name,
            CASE
                WHEN csa.chklst_id = 'v8aE1FXJqW' THEN 'Opening'
                WHEN csa.chklst_id = 'b6L7WfgjKn' THEN 'Closing'
                ELSE 'Other'
            END AS checklist_type,
            MAX(crh.submitted_on) AS submitted_on,
            CASE 
                WHEN COUNT(crh.response_id) > 0 THEN 'Filled'
                ELSE 'Not Filled'
            END AS status
        FROM checklist_site_access csa
        JOIN users u ON u.users_id = csa.users_id
        JOIN sites s ON s.site_id = csa.site_id
        LEFT JOIN checklist_response_head crh
            ON crh.site_id = csa.site_id
            AND crh.submitted_by = csa.users_id
            AND crh.chklst_id = csa.chklst_id
            AND DATE(crh.submitted_on) >= CURRENT_DATE
        WHERE s.isactive = true 
        GROUP BY s.site_name, u.name, csa.chklst_id
        ORDER BY s.site_name, u.name, checklist_type;`
    try {
        const result = await crmPool.query(query);
        return result.rows;
    } catch (error) {
        console.error('Error fetching analytics:', error);
        throw error;
    }
}

const getUserwiseChecklistQuery = async (userId, role) => {
    const siteIds = await getAccessibleSite(userId, role);
    const siteFilterSQL = siteIds.length
        ? `AND s.site_id = ANY($1)`
        : '';

    const query = `SELECT
            s.site_name,
            u.name AS user_name,
            CASE
                WHEN csa.chklst_id = 'v8aE1FXJqW' THEN 'Opening'
                WHEN csa.chklst_id = 'b6L7WfgjKn' THEN 'Closing'
                ELSE 'Other'
            END AS checklist_type,
            MAX(crh.submitted_on) AS submitted_on,
            CASE 
                WHEN COUNT(crh.response_id) > 0 THEN 'Filled'
                ELSE 'Not Filled'
            END AS status
        FROM checklist_site_access csa
        JOIN users u ON u.users_id = csa.users_id
        JOIN sites s ON s.site_id = csa.site_id
        LEFT JOIN checklist_response_head crh
            ON crh.site_id = csa.site_id
            AND crh.submitted_by = csa.users_id
            AND crh.chklst_id = csa.chklst_id
            AND DATE(crh.submitted_on) >= CURRENT_DATE
        WHERE s.isactive = true ${siteFilterSQL}
        GROUP BY s.site_name, u.name, csa.chklst_id
        ORDER BY s.site_name, u.name, checklist_type;`
    try {
        const result = await crmPool.query(query, siteIds.length ? [siteIds] : []);
        return result.rows;
    } catch (error) {
        console.error('Error fetching analytics:', error);
        throw error;
    }
}

const getSiteWiseChecklistDetails = async (role, userId, location, from, to) => {
    try {
        // 1. Get accessible site ids
        const siteIds = await getAccessibleSite(userId, role);

        // 2. Build site filter
        let siteFilterSQL = "";
        const queryParams = [];
        let paramIndex = 1;

        if (siteIds.length) {
            siteFilterSQL += ` AND s.site_id = ANY($${paramIndex})`;
            queryParams.push(siteIds);
            paramIndex++;
        }

        // 3. If location is passed (from React dropdown)
        if (location) {
            siteFilterSQL += ` AND s.site_id = $${paramIndex}`;
            queryParams.push(location);
            paramIndex++;
        }

        // 4. Handle date filters
        let dateFilterSQL = "";
        if (from && to) {
            dateFilterSQL = ` AND DATE(crh.submitted_on) BETWEEN $${paramIndex} AND $${paramIndex + 1}`;
            queryParams.push(from, to);
            paramIndex += 2;
        } else {
            // default: today
            dateFilterSQL = ` AND DATE(crh.submitted_on) = CURRENT_DATE`;
        }

        // 5. Final query
        const query = `
                    SELECT 
                    s.site_id AS id,
                    s.site_name AS name,
                    u.name AS user_name,

                    -- Opening checklist info
                    MAX(CASE WHEN csa.chklst_id = 'v8aE1FXJqW' THEN crh.submitted_on END) AS opening_time,
                    MAX(CASE WHEN csa.chklst_id = 'v8aE1FXJqW' THEN crh.response_id END) AS opening_chkId,
                    CASE 
                        WHEN COUNT(CASE WHEN csa.chklst_id = 'v8aE1FXJqW' AND crh.response_id IS NOT NULL THEN 1 END) > 0 
                        THEN 'Completed' 
                        ELSE 'Pending' 
                    END AS opening_status,

                    -- Closing checklist info
                    MAX(CASE WHEN csa.chklst_id = 'b6L7WfgjKn' THEN crh.submitted_on END) AS closing_time,
                    MAX(CASE WHEN csa.chklst_id = 'b6L7WfgjKn' THEN crh.response_id END) AS closing_chkId,
                    CASE 
                        WHEN COUNT(CASE WHEN csa.chklst_id = 'b6L7WfgjKn' AND crh.response_id IS NOT NULL THEN 1 END) > 0 
                        THEN 'Completed' 
                        ELSE 'Pending' 
                    END AS closing_status

                FROM checklist_site_access csa
                JOIN users u 
                    ON u.users_id = csa.users_id
                JOIN sites s 
                    ON s.site_id = csa.site_id
                LEFT JOIN checklist_response_head crh
                    ON crh.site_id = csa.site_id
                    AND crh.submitted_by = csa.users_id
                    AND crh.chklst_id = csa.chklst_id
                    ${dateFilterSQL}

                WHERE s.isactive = true
                ${siteFilterSQL}
                GROUP BY s.site_id, s.site_name, u.name
                ORDER BY s.site_name, u.name;

    `;

        const result = await crmPool.query(query, queryParams);
        return result.rows;

    } catch (error) {
        console.error("Error fetching site-wise checklist details:", error);
        throw error;
    }
};

const getChecklistDetailsQuery = async (chkId) => {
  const query = `
    SELECT 
      q.question_text,
      crq.img_url,
      crq.response as answer
    FROM checklist_response_questions crq 
    LEFT JOIN checklist_questions q 
      ON crq.chkque_id = q.chkque_id
    WHERE crq.response_id = $1 AND crq.img_url is not null
  `;
  try {
    return await crmPool.query(query, [chkId]);
  } catch (error) {
    console.error("Error fetching checklist details:", error);
    throw error;
  }
};


module.exports = {
    cityWise,
    siteTrend,
    userWise,
    getChecklistDataQuery,
    getChecklistQuestionQuery,
    addChecklistQuery,
    fetchChecklistAnalytics,
    getUserwiseChecklistQuery,
    getSiteWiseChecklistDetails,
    getChecklistDetailsQuery
}