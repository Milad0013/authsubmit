document.addEventListener('DOMContentLoaded', function () {
    const signupForm = document.getElementById('loginForm');
  
    signupForm.addEventListener('submit', async function (event) {
        event.preventDefault();
  
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
  
        // Create user object
        const user = {
            email: email,
            password: password
        };
  
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(user)
            });
  
            const data = await response.json();
  
            if (response.ok) {
                // Store token in cookies
                document.cookie = `token=${data.token}; path=/`; // Set cookie with path '/'
                
                // Redirect or perform any action after successful signup
                window.location.href = '/dashboard'; // Change to appropriate URL
            } else {
                // Show error alert
                alert(data.message); // Display error message from server
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.'); // Generic error message
        }
    });
  });
  