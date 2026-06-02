// Example: Toggle feature description
document.addEventListener('DOMContentLoaded', () => {
    const features = document.querySelectorAll('.feature-item');

    features.forEach(feature => {
        feature.addEventListener('click', () => {
            const description = feature.querySelector('.description');
            description.classList.toggle('hidden');
        });
    });
});
