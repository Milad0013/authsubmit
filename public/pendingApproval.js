document.addEventListener('DOMContentLoaded', function () {
    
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
})
