const { crmPool } = require('./libraries/database')
const nlp = require('compromise');
const fs = require('fs');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;


// Function to analyze comments and generate report
async function analyzeFeedback() {
  try {
    // Fetch comments and satisfaction status from PostgreSQL
    const res = await crmPool.query(`SELECT suggestions, satisfaction FROM feedback_master WHERE suggestions IS NOT NULL AND suggestions <> '' `);
    const feedbackData = res.rows;
    // Filter out short comments (less than 5 words or 20 characters)
    const detailedFeedback = feedbackData.filter(data => {
      const wordCount = data.suggestions.split(/\s+/).length;
      return wordCount >= 5 && data.suggestions.length >= 20;
    });

    // Analyze comments
    const analysisResults = detailedFeedback.map(data => {
      const doc = nlp(data.suggestions);
      const satisfaction = data.satisfaction === 'satisfied' ? 'Satisfied' : 'Not Satisfied';

      // Extract key phrases (requirements or issues)
      let analysis = '';
      const urgentKeywords = ['urgent', 'issue', 'problem', 'broken', 'fix', 'immediately'];
      const improvementKeywords = ['improve', 'improvement', 'better', 'enhance'];
      const requestKeywords = ['add', 'more', 'variety', 'new', 'include'];

      // Check for urgent issues
      if (urgentKeywords.some(keyword => data.suggestions.toLowerCase().includes(keyword))) {
        analysis = 'Reported issue needing immediate attention';
        const topics = doc.topics().out('array');
        if (topics.length > 0) {
          analysis += `: ${topics.join(', ')}`;
        }
      }
      // Check for improvement suggestions
      else if (improvementKeywords.some(keyword => data.suggestions.toLowerCase().includes(keyword))) {
        analysis = 'Suggested improvement';
        const topics = doc.topics().out('array');
        if (topics.length > 0) {
          analysis += ` in ${topics.join(', ')}`;
        }
      }
      // Check for feature requests
      else if (requestKeywords.some(keyword => data.suggestions.toLowerCase().includes(keyword))) {
        analysis = 'Requested additional features';
        const topics = doc.topics().out('array');
        if (topics.length > 0) {
          analysis += `: ${topics.join(', ')}`;
        }
      }
      // Default: General comment
      else {
        analysis = 'General comment';
        const topics = doc.topics().out('array');
        if (topics.length > 0) {
          analysis += `: ${topics.join(', ')}`;
        }
      }

      return {
        comment: data.suggestions,
        satisfaction,
        analysis,
      };
    });

    // Generate CSV report
    const csvWriter = createCsvWriter({
      path: 'feedback_report.csv',
      header: [
        { id: 'comment', title: 'Comment' },
        { id: 'satisfaction', title: 'Satisfaction' },
        { id: 'analysis', title: 'Analysis' },
      ],
    });

    await csvWriter.writeRecords(analysisResults);
    console.log('Report generated: feedback_report.csv');

    // Summary for management
    const summary = {
      totalComments: detailedFeedback.length,
      satisfied: analysisResults.filter(r => r.satisfaction === 'Satisfied').length,
      notSatisfied: analysisResults.filter(r => r.satisfaction === 'Not Satisfied').length,
      urgentAttention: analysisResults.filter(r => r.analysis.includes('immediate attention')).length,
      askForImprovements: analysisResults.filter(r => r.analysis.includes('Suggested improvement')).length,
      featureRequests: analysisResults.filter(r => r.analysis.includes('Requested additional features')).length,
    };
    console.log('Summary:', summary);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await crmPool.end();
  }
}

// Run the analysis
analyzeFeedback();