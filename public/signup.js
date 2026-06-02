document.addEventListener('DOMContentLoaded', function () {
  const signupForm = document.getElementById('signupForm');

  signupForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      const username = document.getElementById('username').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      const role = document.getElementById('role').value;

      // Check if passwords match
      if (password !== confirmPassword) {
          alert('Passwords do not match');
          return;
      }

      // Create user object
      const user = {
          username: username,
          email: email,
          password: password,
          role: role
      };

      try {
          const response = await fetch('/api/signup', {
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
              console.log("redirect")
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
