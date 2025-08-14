// export const validateForm = (formData, questions) => {
//   const newErrors = {};

//   if (!formData.name || formData.name.trim().length < 2) {
//     newErrors.name = "Name must be at least 2 characters long";
//   }

//   if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
//     newErrors.email = "Please enter a valid email address";
//   }

//   if (formData.phone && !/^\+?[1-9]\d{1,14}$/.test(formData.phone)) {
//     newErrors.phone = "Please enter a valid phone number";
//   }

//   if (formData.satisfaction === null) {
//     newErrors.satisfaction = "Please select your satisfaction level";
//   }

//   if (!formData.ratings || formData.ratings.length !== questions.length) {
//     newErrors.ratings = "Ratings do not match the number of questions.";
//   }

//   return newErrors;
// };

export const validateForm = (formData, questions, isCustomerInfo_Require = false) => {
  const newErrors = {};

  // Name is always required
  if (!formData.name || formData.name.trim().length < 2) {
    newErrors.name = "Name must be at least 2 characters long";
  }

  // Conditionally required fields
  if (isCustomerInfo_Require) {
    // Phone validation
    if (!formData.phone || !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be 10 digits";
    }

    // Email validation
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // ID validation
    if (!formData.id || formData.id.trim().length < 3) {
      newErrors.id = "ID is required and must be at least 3 characters long";
    }
  } else {
    // Optional email/phone, validate only if filled
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be 10 digits";
    }
  }

  // Satisfaction selection
  if (formData.satisfaction === null) {
    newErrors.satisfaction = "Please select your satisfaction level";
  }

  // If not satisfied, comment is required
if (formData.satisfaction === 'not_satisfied' && (!formData.comment || formData.comment.trim().length < 10)) {
  newErrors.comment = "If you are not satisfied, please provide us with your comments so we can understand the exact reason (minimum 10 characters)";
}

  // Ratings validation
  if (!formData.ratings || formData.ratings.length !== questions.length) {
    newErrors.ratings = "Please rate all questions.";
  } else {
    formData.ratings.forEach((rating, idx) => {
      if (rating < 1 || rating > 5) {
        newErrors[`rating_${idx}`] = `Please rate question ${idx + 1}`;
      }
    });
  }

  return newErrors;
};
