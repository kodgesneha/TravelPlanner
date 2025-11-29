// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    
    // Get references to the form and output elements
    const plannerForm = document.getElementById('planner-form');
    const loadingEl = document.getElementById('loading');
    const outputEl = document.getElementById('itinerary-output');
    const generateBtn = document.getElementById('generate-btn');

    // Listen for the form submission
    plannerForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent the form from reloading the page

        // 1. Get user inputs from the form
        const startCity = document.getElementById('startCity').value;
        const destination = document.getElementById('destination').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        const interests = document.getElementById('interests').value;
        const style = document.getElementById('style').value;

        // Validate dates
        if (new Date(startDate) >= new Date(endDate)) {
            alert('End date must be after start date');
            return;
        }

        // Format dates for display
        const dates = `${formatDate(startDate)} - ${formatDate(endDate)}`;

        // 2. Show loading message and disable button
        loadingEl.classList.remove('hidden');
        loadingEl.innerHTML = '<div style="color: #667eea; font-weight: 600;">Crafting your perfect adventure...</div>';
        outputEl.innerHTML = ''; // Clear old results
        generateBtn.disabled = true;
        generateBtn.textContent = '✨ Generating...';

        try {
            // 3. Send data to the backend server
            const response = await fetch('http://localhost:3000/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    startCity,
                    destination,
                    dates,
                    startDate,
                    endDate,
                    interests,
                    style
                }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok.');
            }

            const data = await response.json();

            // 4. Save the structured result in sessionStorage and navigate to results page
            // The server now returns { itinerary: string, places: [...] }
            try {
                sessionStorage.setItem('aiTravelResults', JSON.stringify(data));
                window.location.href = 'results.html';
                return; // stop further execution on this page
            } catch (storageErr) {
                console.error('Failed to save results to sessionStorage', storageErr);
                // Fallback: render itinerary as before
                const formattedHtml = marked.parse(data.itinerary || '');
                outputEl.innerHTML = `<div class="itinerary-card">${formattedHtml}</div>`;
                
                // Add animation delays to list items
                const listItems = outputEl.querySelectorAll('li');
                listItems.forEach((item, index) => {
                    item.style.setProperty('--item-index', index);
                });
            }

        } catch (error) {
            console.error('Error:', error);
            outputEl.innerHTML = `<div class="itinerary-card" style="color: red;"><strong>Error:</strong> ${error.message}</div>`;
        } finally {
            // 5. Hide loading message and re-enable button
            loadingEl.classList.add('hidden');
            generateBtn.disabled = false;
            generateBtn.textContent = 'Generate My Trip';
        }
    });

    // Helper function to format date
    function formatDate(dateString) {
        const date = new Date(dateString);
        const options = { month: 'long', day: 'numeric', year: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').setAttribute('min', today);
    document.getElementById('endDate').setAttribute('min', today);

    // Update end date minimum when start date changes
    document.getElementById('startDate').addEventListener('change', (e) => {
        const startDate = e.target.value;
        document.getElementById('endDate').setAttribute('min', startDate);
    });
});