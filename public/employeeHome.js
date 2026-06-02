document.addEventListener('DOMContentLoaded', function () {
    const assignmentTable = document.getElementById('assignmentTable').getElementsByTagName('tbody')[0];
    const attachmentInput = document.getElementById('attachment');
    let selectedFiles = [];
    const fileListContainer = document.getElementById('fileList');
    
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
    // Event listener for opening the assignment submission modal
    assignmentTable.addEventListener('click', function (event) {
        if (event.target.classList.contains('submit-btn')) {
            document.getElementById('submitAssignmentId').value = event.target.dataset.assignmentId;
            openSubmissionModal();
        }
    });

    const updateFileList = () => {
        fileListContainer.innerHTML = '';
        selectedFiles.forEach((file, index) => {
            const listItem = document.createElement('li');
            listItem.textContent = file.name;
    
            // Add a remove button for each file
            const removeButton = document.createElement('button');
            removeButton.textContent = 'Remove';
            removeButton.classList.add('remove-button'); // Add the remove-button class
            
            removeButton.addEventListener('click', function (e) {
                e.preventDefault();
    
                // Remove the selected file from the array
                selectedFiles.splice(index, 1);
    
                updateFileList();
            });
    
            listItem.appendChild(removeButton);
            listItem.classList.add('file-list-item'); // Add the file-list-item class
            fileListContainer.appendChild(listItem);
        });
    };

    attachmentInput.addEventListener('change', function () {
        // Create a new array of selected files each time the input changes
        const newFiles = Array.from(attachmentInput.files);
    
        // Add the new files to the existing selectedFiles array
        selectedFiles.push(...newFiles);
    
        console.log(selectedFiles);
        updateFileList();
    });

    // Function to open the assignment submission modal
    function openSubmissionModal() {
        $('#assignmentSubmissionModal').modal('show');
    }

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
            const row = assignmentTable.insertRow();
            row.innerHTML = `
                <td>${assignment.title}</td>
                <td>${assignment.description}</td>
                <td>${assignment.createdBy}</td>
                <td>${assignment.dueDate}</td>
                <td>${assignment.submissionDate ? assignment.submissionDate : "Not Submitted Yet"}</td>
                <td>${assignment.status}</td>
                <td><button class="comments-btn btn btn-secondary" data-assignment-id="${assignment._id}">View</button></td>
                <td><button class="attachment-btn btn btn-info">Attachment</button></td>
                <td>
                    ${assignment.status == 'submitted' ? '' : `<button class="submit-btn btn btn-success" data-assignment-id="${assignment._id}">Submit</button>`}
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
                            button.textContent = attachment.filename;
                            button.classList.add('attachment-download-btn', 'btn', 'btn-primary');
                            button.dataset.attachmentUrl = `http://localhost:5500/api/files/${attachment.fileId}`;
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

    const assignmentSubmissionForm = document.getElementById('assignmentSubmissionForm');
    assignmentSubmissionForm.addEventListener('submit', function (event) {
        event.preventDefault();
    
        const formData = new FormData(); // Construct FormData from the form
        const assignmentId = document.getElementById('submitAssignmentId').value;
        const comment = document.getElementById('submissionComment').value;
        console.log(formData);
        console.log(comment);
        // Append selected files to the FormData object
        formData.append('comment', comment);
        for (const file of selectedFiles) {
            formData.append('attachments', file); // Corrected key name to 'attachments'
        }
        console.log(formData);
        // Send a POST request to submit the assignment with attachments
        fetch(`/api/assignments/${assignmentId}/submit`, {
            method: 'POST',
            body: formData
        })
            .then(response => {
                if (response.ok) {
                    // Assignment submitted successfully, close modal and fetch updated assignments
                    $('#assignmentSubmissionModal').modal('hide');
                    fetchAssignments();
                } else {
                    // Handle error response
                    console.error('Failed to submit assignment:', response.status, response.statusText);
                    // Optionally display an error message to the user
                    window.alert('Failed to submit assignment. Please try again later.');
                }
            })
            .catch(error => {
                console.error('Error submitting assignment:', error);
                // Optionally display an error message to the user
                window.alert('An error occurred while submitting the assignment. Please try again later.');
            });
    });    
});
