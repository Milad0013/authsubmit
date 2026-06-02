document.addEventListener('DOMContentLoaded', function () {
    const usersTable = document.getElementById('userTable').getElementsByTagName('tbody')[0];
    
    document.getElementById('logoutButton').addEventListener('click', () => {
        console.log("clicked")
        clearCookies();
        window.location.href = '/';
    });

    function clearCookies() {
        // Get all cookies
        var cookies = document.cookie.split(";");
    
        // Loop through each cookie and clear it by setting its expiration date to the past
        for (var i = 0; i < cookies.length; i++) {
            var cookie = cookies[i];
            var eqPos = cookie.indexOf("=");
            var name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
        }
    }

    // Function to fetch users
    function fetchUsers() {
        // Send GET request to 'api/users'
        fetch('/api/users')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(users => {
                // Call displayUsers to render the fetched users
                console.log(users);
                displayUsers(users);
            })
            .catch(error => {
                console.error('Error fetching users:', error);
                // Handle error, e.g., show alert
                alert('Error fetching users. Please try again later.');
            });
    }

    // Function to display users in the table
    function displayUsers(users) {
        usersTable.innerHTML = ''; // Clear existing rows
        users.forEach(user => {
            const row = usersTable.insertRow();
            row.innerHTML = `
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td>${user.role}</td>
                <td>${user.approved}</td>
                <td>
                    ${user.approved ? `<button class="submit-btn btn btn-success" data-user-id="${user._id}">Restrict</button>` : `<button class="submit-btn btn btn-success" data-user-id="${user._id}">Approve</button>`}
                    <button class="delete-btn btn btn-danger" data-user-id="${user._id}">Delete</button>
                </td>
            `;
        });
        // Add event listeners for delete and approve buttons
        usersTable.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', function () {
                const userId = button.dataset.userId;
                if (confirm('Are you sure you want to delete this user?')) {
                    deleteUser(userId);
                }
            });
        });
        usersTable.querySelectorAll('.submit-btn').forEach(button => {
            button.addEventListener('click', function () {
                const userId = button.dataset.userId;
                const action = button.innerText.toLowerCase(); // Get the action from the button text
        
                // Ask for confirmation based on the action
                const confirmationMessage = `Are you sure you want to ${action} this user?`;
                if (confirm(confirmationMessage)) {
                    restrictApproveUser(userId, action === 'approve'); // Pass true for approve, false for restrict
                }
            });
        });
        
    }

    // Function to delete a user
    function deleteUser(userId) {
        fetch(`/api/users/${userId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (response.ok) {
                // User deleted successfully, fetch updated users
                fetchUsers();
            } else {
                // Handle error response
                console.error('Failed to delete user:', response.status, response.statusText);
                // Optionally display an error message to the user
                window.alert('Failed to delete user. Please try again later.');
            }
        })
        .catch(error => {
            console.error('Error deleting user:', error);
            // Optionally display an error message to the user
            window.alert('An error occurred while deleting the user. Please try again later.');
        });
    }

    // Function to restrict/approve a user
    function restrictApproveUser(userId, approved) {
        fetch(`/api/users/${userId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ approved }) // Change to false if you want to restrict instead
        })
        .then(response => {
            if (response.ok) {
                // User restricted/approved successfully, fetch updated users
                fetchUsers();
            } else {
                // Handle error response
                console.error('Failed to restrict/approve user:', response.status, response.statusText);
                // Optionally display an error message to the user
                window.alert('Failed to restrict/approve user. Please try again later.');
            }
        })
        .catch(error => {
            console.error('Error restricting/approving user:', error);
            // Optionally display an error message to the user
            window.alert('An error occurred while restricting/approving the user. Please try again later.');
        });
    }

    // Fetch users on page load
    fetchUsers();   
});
