document.addEventListener('DOMContentLoaded', function () {
    const addAssignmentBtn = document.getElementById('addAssignmentBtn');
    const addAssignmentModal = document.getElementById('addAssignmentModal');
    const addReviewModal = document.getElementById('assignmentReviewModal');
    const addReviewForm = document.getElementById('assignmentReviewForm');
    const updateAssignmentModal = document.getElementById('updateAssignmentModal');
    const closeBtn = document.querySelector('#addAssignmentModal .close');
    const addAssignmentForm = document.getElementById('addAssignmentForm');
    const assignmentTable = document.getElementById('assignmentTable').getElementsByTagName('tbody')[0];
    const assignToInput = document.getElementById('assignTo'); // Get the assign to input field
    const matchList = document.getElementById('matchList'); // Get the match list container

    document.getElementById('logoutButton').addEventListener('click', ()=>{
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

    // Open modal when "Add Assignment" button is clicked
    addAssignmentBtn.addEventListener('click', function () {
        $(addAssignmentModal).modal('show');
        flatpickr('#dueDate', {
            enableTime: true,
            dateFormat: 'Y-m-d H:i', // Customize the date-time format as needed
        });
    });

    // Close modal when close button is clicked
    closeBtn.addEventListener('click', function () {
        $(addAssignmentModal).modal('hide');
    });

    // Close modal when user clicks outside the modal content
    window.addEventListener('click', function (event) {
        if (event.target == addAssignmentModal) {
            $(addAssignmentModal).modal('hide');
        }
    });

    // Function to fetch assignments
    function fetchAssignments() {
        // Send GET request to 'api/assignments'
        fetch('/api/assignments')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(assignments => {
                // Call displayAssignments to render the fetched assignments
                console.log(assignments);
                displayAssignments(assignments);
            })
            .catch(error => {
                console.error('Error fetching assignments:', error);
                // Handle error, e.g., show alert
                alert('Error fetching assignments. Please try again later.');
            });
    }

    // Function to display assignments in the table
    function displayAssignments(assignments) {
        assignmentTable.innerHTML = ''; // Clear existing rows
        assignments.forEach(assignment => {
            console.log(assignment);
            const row = assignmentTable.insertRow();
            row.innerHTML = `
                <td>${assignment.title}</td>
                <td>${assignment.description}</td>
                <td>${assignment.assignedTo}</td>
                <td>${assignment.dueDate}</td>
                <td>${assignment.submissionDate ? assignment.submissionDate : "Not Submitted Yet"}</td>
                <td>${assignment.status}</td>
                <td><button class="comments-btn btn btn-secondary" data-assignment-id="${assignment._id}">View</button></td>
                <td><button class="attachment-btn btn btn-info">Attachment</button></td>
                <td>
                    <button class="edit-btn btn btn-primary" data-assignment-id="${assignment._id}">Edit</button>
                    ${assignment.status=='submitted' ? `
                            <button class="approve-btn btn btn-success" data-assignment-id="${assignment._id}">Approve</button>
                            <button class="review-btn btn btn-danger" data-assignment-id="${assignment._id}">Review</button>` : ''}
                    <button class="delete-btn btn btn-danger" data-assignment-id="${assignment._id}">Delete</button>
                </td>
            `;
        });
        // Add event listeners for delete and approve buttons
        assignmentTable.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', function () {
                const assignmentId = button.dataset.assignmentId;
                if (confirm('Are you sure you want to delete this assignment?')) {
                    deleteAssignment(assignmentId);
                }
            });
        });

        assignmentTable.querySelectorAll('.approve-btn').forEach(button => {
            button.addEventListener('click', function () {
                const assignmentId = button.dataset.assignmentId;
                if (confirm('Are you sure you want to approve this assignment?')) {
                    approveAssignment(assignmentId);
                }
            });
        });

        assignmentTable.addEventListener('click', function (event) {
            if (event.target.classList.contains('review-btn')) {
                const assignmentId = event.target.dataset.assignmentId;
                document.getElementById('reviewAssignmentId').value = assignmentId;
                $(addReviewModal).modal('show');
            }
        });
    }

    // Function to delete an assignment
    function deleteAssignment(assignmentId) {
        fetch(`/api/assignments/${assignmentId}`, {
            method: 'DELETE'
        })
            .then(response => {
                if (response.ok) {
                    // Assignment deleted successfully, fetch updated assignments
                    fetchAssignments();
                } else {
                    // Handle error response
                    console.error('Failed to delete assignment:', response.status, response.statusText);
                    // Optionally display an error message to the user
                    window.alert('Failed to delete assignment. Please try again later.');
                }
            })
            .catch(error => {
                console.error('Error deleting assignment:', error);
                // Optionally display an error message to the user
                window.alert('An error occurred while deleting the assignment. Please try again later.');
            });
    }

    addReviewForm.addEventListener('submit', function (event) {
        event.preventDefault();
        let assignmentId = document.getElementById('reviewAssignmentId').value;
        const comment = document.getElementById('reviewComment').value;
        const review = {
            comment
        };

        console.log(review);

        fetch(`/api/assignments/${assignmentId}/review`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(review)
        })
            .then(response => {
                if (response.ok) {
                    // Assignment created successfully, close modal, fetch updated assignments, and clear form fields
                    $(addReviewModal).modal('hide');
                    fetchAssignments();
                    addReviewForm.reset();
                } else {
                    // Handle error response
                    console.error('Failed to add review:', response.status, response.statusText);
                    // Optionally display an error message to the user
                    window.alert('Failed to add review. Please try again later.');
                }
            })
            .catch(error => {
                console.error('Error creating assignment:', error);
                // Optionally display an error message to the user
                window.alert('An error occurred while creating the assignment. Please try again later.');
            });
    });

    // Function to approve an assignment
    function approveAssignment(assignmentId) {
        fetch(`/api/assignments/${assignmentId}/approve`, {
            method: 'PUT'
        })
            .then(response => {
                if (response.ok) {
                    // Assignment approved successfully, fetch updated assignments
                    fetchAssignments();
                } else {
                    // Handle error response
                    console.error('Failed to approve assignment:', response.status, response.statusText);
                    // Optionally display an error message to the user
                    window.alert('Failed to approve assignment. Please try again later.');
                }
            })
            .catch(error => {
                console.error('Error approving assignment:', error);
                // Optionally display an error message to the user
                window.alert('An error occurred while approving the assignment. Please try again later.');
            });
    }

    // Fetch assignments on page load
    fetchAssignments();

    assignmentTable.addEventListener('click', function (event) {
        if (event.target.classList.contains('comments-btn')) {
            const assignmentId = event.target.dataset.assignmentId; // Assuming assignment ID is stored in data attribute
            openCommentsModal(assignmentId);
        }
    });


    function openCommentsModal(assignmentId) {
        // Fetch comments for the selected assignment along with user information
        document.getElementById('commentsAssignmentId').value = assignmentId;
        fetch(`/api/assignments/${assignmentId}/comments`)
            .then(response => response.json())
            .then(comments => {
                // Populate modal content with comments and user information
                const commentsModal = document.getElementById('commentsModal');
                const modalBody = commentsModal.querySelector('.modal-body');
                modalBody.innerHTML = ''; // Clear previous content
    
                if (comments.length > 0) {
                    comments.forEach(comment => {
                        const commentDiv = document.createElement('div');
                        commentDiv.classList.add('comment-container');
                        
                        // Display user information
                        const userSpan = document.createElement('span');
                        userSpan.classList.add('comment-user');
                        userSpan.textContent = `Comment by: ${comment.user.email}`; // Assuming user name is available in the comment object
                        commentDiv.appendChild(userSpan);
    
                        // Display comment text
                        const commentTextDiv = document.createElement('div');
                        commentTextDiv.classList.add('comment-text');
                        commentTextDiv.textContent = comment.text; // Assuming text is the property in your comment object
                        commentDiv.appendChild(commentTextDiv);
    
                        modalBody.appendChild(commentDiv);
                    });
                } else {
                    modalBody.textContent = "No comments found.";
                }
                // Show the modal
                $(commentsModal).modal('show');
            })
            .catch(error => console.error('Error fetching comments:', error));
    }

    // Handle form submission for adding a new comment
    const commentsForm = document.getElementById('commentsForm');
    commentsForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const assignmentId = document.getElementById('commentsAssignmentId').value; // Retrieve assignment ID from hidden input field
        const assignmentTitle = document.getElementById('commentsAssignmentTitle').textContent;
        const commentText = document.getElementById('commentText').value;
        console.log(assignmentId);
        // Call your API to add new comment
        fetch(`/api/assignments/${assignmentId}/comments`, { // Include assignment ID in the URL
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                assignmentTitle: assignmentTitle,
                text: commentText
            })
        })
            .then(response => response.json())
            .then(newComment => {
            const modalBody = document.getElementById('commentsModal').querySelector('.modal-body');
            const newCommentDiv = document.createElement('div');
            newCommentDiv.classList.add('comment-container');
            
            // Display user information
            const userSpan = document.createElement('span');
            userSpan.classList.add('comment-user');
            userSpan.textContent = `Comment by: ${newComment.user.email}`; // Assuming user name is available in the newComment object
            newCommentDiv.appendChild(userSpan);

            // Display comment text
            const commentTextDiv = document.createElement('div');
            commentTextDiv.classList.add('comment-text');
            commentTextDiv.textContent = newComment.text; // Assuming text is the property in the newComment object
            newCommentDiv.appendChild(commentTextDiv);

            modalBody.appendChild(newCommentDiv);

            // Clear the comment input field
            document.getElementById('commentText').value = '';
            })
            .catch(error => console.error('Error adding comment:', error));
    });

    // Handle form submission for adding a new assignment
    addAssignmentForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const dueDate = document.getElementById('dueDate').value;
        const assignTo = document.getElementById('assignTo').value; // Get assign to email value

        const newAssignment = {
            title: title,
            description: description,
            dueDate: dueDate,
            assignTo: assignTo // Include assign to email in the new assignment data
        };

        console.log(newAssignment);

        fetch('/api/assignments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newAssignment)
        })
            .then(response => {
                if (response.ok) {
                    // Assignment created successfully, close modal, fetch updated assignments, and clear form fields
                    $(addAssignmentModal).modal('hide');
                    fetchAssignments();
                    addAssignmentForm.reset();
                } else {
                    // Handle error response
                    console.error('Failed to create assignment:', response.status, response.statusText);
                    // Optionally display an error message to the user
                    window.alert('Failed to create assignment. Please try again later.');
                }
            })
            .catch(error => {
                console.error('Error creating assignment:', error);
                // Optionally display an error message to the user
                window.alert('An error occurred while creating the assignment. Please try again later.');
            });
    });


    // Event delegation for edit buttons
    assignmentTable.addEventListener('click', function (event) {
        if (event.target.classList.contains('edit-btn')) {
            // Retrieve the assignment details from the corresponding row
            document.getElementById('updateAssignmentId').value = event.target.dataset.assignmentId;
            const row = event.target.closest('tr');
            const title = row.cells[0].textContent;
            const description = row.cells[1].textContent;
            const assignTo = row.cells[2].textContent;
            const dueDate = row.cells[3].textContent;
    
            // Prefill the form fields in the update modal with the retrieved assignment details
            document.getElementById('updateTitle').value = title;
            document.getElementById('updateDescription').value = description;
            document.getElementById('updateAssignTo').value = assignTo;
            document.getElementById('updateDueDate').value = dueDate;
    
            // Open the update modal
            $(updateAssignmentModal).modal('show');
            flatpickr('#updateDueDate', {
                enableTime: true,
                dateFormat: 'Y-m-d H:i', // Customize the date-time format as needed
            });
        }
    });

    // Call API when anything is entered into the assignTo input field
    assignToInput.addEventListener('input', function () {
        const inputValue = assignToInput.value;

        // Call your API with the inputValue
        fetch(`/api/getUsersByPartialMatch?search=${inputValue}`)
            .then(response => response.json())
            .then(data => {
                // Clear previous matches
                matchList.innerHTML = '';

                // Check if there are any matches
                if (data.length > 0) {
                    // Display the matches
                    data.forEach(match => {
                        const option = document.createElement('option');
                        option.value = match.email; // Set the value of the option to the email
                        matchList.appendChild(option);
                    });
                } else {
                    // If no matches found, display "No user with this email or username"
                    const noMatchOption = document.createElement('option');
                    noMatchOption.textContent = "No user with this email or username";
                    matchList.appendChild(noMatchOption);
                }

                // Make sure the datalist is visible
                assignToInput.setAttribute('list', 'matchList');
            })
            .catch(error => console.error('Error fetching data:', error));
    });

    // Handle selection from the suggestions
    assignToInput.addEventListener('change', function () {
        // Clear the input field if the value is not in the suggestions
        if (!Array.from(matchList.options).some(option => option.value === assignToInput.value)) {
            assignToInput.value = '';
        }
    });
    assignmentTable.addEventListener('click', function (event) {
        if (event.target.classList.contains('attachment-btn')) {
            const assignmentId = event.target.closest('tr').querySelector('.comments-btn').dataset.assignmentId;
            fetch(`/api/assignments/${assignmentId}/attachments`)
                .then(response => response.json())
                .then(attachments => {
                    const attachmentsList = document.getElementById('attachmentsList');
                    attachmentsList.innerHTML = ''; // Clear previous attachments
                    if (attachments.length > 0) {
                        attachments.forEach(attachment => {
                            const button = document.createElement('button');
                            button.classList.add('attachment-download-btn', 'btn', 'btn-primary');
                            button.style.color = 'white';
    
                            const aTag = document.createElement('a');
                            aTag.href = `http://localhost:5500/api/files/${attachment.fileId}`;
                            aTag.download = attachment.filename;
                            aTag.textContent = attachment.filename;
                            aTag.style.color = 'white';
    
                            button.appendChild(aTag);
                            attachmentsList.appendChild(button);
                        });
                    } else {
                        const message = document.createElement('p');
                        message.textContent = "No attachments found.";
                        attachmentsList.appendChild(message);
                    }
                    $('#attachmentsModal').modal('show'); // Show the modal
                })
                .catch(error => console.error('Error fetching attachments:', error));
        }
    });
    // Open file in new tab when an attachment button is clicked
    document.getElementById('attachmentsList').addEventListener('click', function (event) {
        if (event.target.classList.contains('attachment-download-btn')) {
            const attachmentUrl = event.target.dataset.attachmentUrl;
            window.open(attachmentUrl, '_blank');
        }
    });

    // Handle form submission for updating a assignment
const updateAssignmentForm = document.getElementById('updateAssignmentForm');
updateAssignmentForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const assignmentId = document.getElementById('updateAssignmentId').value;
    // Retrieve updated assignment details from the form
    const title = document.getElementById('updateTitle').value;
    const description = document.getElementById('updateDescription').value;
    const dueDate = document.getElementById('updateDueDate').value;
    const assignTo = document.getElementById('updateAssignTo').value;

    // Construct the updated assignment object
    const updatedAssignment = {
        title: title,
        description: description,
        dueDate: dueDate,
        assignTo: assignTo
    };

    // Send a PUT request to update the assignment
    fetch(`/api/assignments/${assignmentId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedAssignment)
    })
    .then(response => {
        if (response.ok) {
            // Assignment updated successfully, close modal, fetch updated assignments
            $(updateAssignmentModal).modal('hide');
            fetchAssignments();
        } else {
            // Handle error response
            console.error('Failed to update assignment:', response.status, response.statusText);
            // Optionally display an error message to the user
            window.alert('Failed to update assignment. Please try again later.');
        }
    })
    .catch(error => {
        console.error('Error updating assignment:', error);
        // Optionally display an error message to the user
        window.alert('An error occurred while updating the assignment. Please try again later.');
    });
});
});
