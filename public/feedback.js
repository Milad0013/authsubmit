document.addEventListener('DOMContentLoaded', function () {
    const feedbackForm = document.getElementById('feedbackForm');

    feedbackForm.addEventListener('submit', function (event) {
        event.preventDefault(); // Prevent default form submission
        
        const formData = new FormData(feedbackForm); // Create FormData object from form data

        // Convert FormData object to JSON
        const jsonData = {};
        formData.forEach(function (value, key) {
            jsonData[key] = value;
        });

        // Send POST request to API
        fetch('api/feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(jsonData)
        })
        .then(response => {
            if (response.ok) {
                alert('Feedback received! Thank you.'); // Display alert if feedback received successfully
                feedbackForm.reset(); // Reset form after successful submission
            } else {
                alert('Feedback submission failed. Please try again.'); // Display alert if submission failed
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An error occurred. Please try again later.'); // Display alert for any errors
        });
    });
});
