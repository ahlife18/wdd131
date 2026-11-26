const reviewCountElement = document.getElementById("review-count");
const confirmationMessage = document.getElementById("confirmation-message");
const submittedData = new URLSearchParams(window.location.search);
const isFormSubmission =
  submittedData.has("productName") &&
  submittedData.has("overallRating") &&
  submittedData.has("installationDate");
const storageKey = "wdd131-product-review-count";
let reviewCount = Number.parseInt(localStorage.getItem(storageKey), 10);

if (Number.isNaN(reviewCount) || reviewCount < 0) {
  reviewCount = 0;
}

if (isFormSubmission) {
  reviewCount += 1;
  localStorage.setItem(storageKey, String(reviewCount));
} else {
  confirmationMessage.textContent = "Submit the product review form to record a review.";
}

reviewCountElement.textContent = String(reviewCount);
