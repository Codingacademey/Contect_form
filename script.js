document.addEventListener('DOMContentLoaded', () => {
	const form = document.getElementById('feedbackForm');
	const thankYouMessage = document.getElementById('thankYouMessage');
	const userNameSpan = document.getElementById('userName');
	const nameInput = document.getElementById('name');
	const emailInput = document.getElementById('email');

	// Deployed Google Apps Script Web App URL
	const scriptURL = 'https://script.google.com/macros/s/AKfycbxYB77GYboY8KdP7xED-HWLyoOyqbQfDW7Nx1jvP3NS8lFagJL6X8BhXiG09ECNchFDTg/exec';

	form.addEventListener('submit', async function(event) {
		event.preventDefault();

		const name = nameInput.value.trim();
		const email = emailInput.value.trim();

		if (!name || !email) {
			alert('Please fill out all required fields marked with a star (*).');
			return;
		}

		const selectedSound = (document.querySelector('input[name="senses-sound"]:checked') || {}).value || '';
		const definingMoment = (document.getElementById('definingMoment') || {}).value || '';
		const hiddenGem = (document.getElementById('hiddenGem') || {}).value || '';
		const selectedFood = (document.querySelector('input[name="food-choice"]:checked') || {}).value || '';
		const surprise = (document.getElementById('surprise') || {}).value || '';
		const futureChallenge = (document.querySelector('input[name="future-challenge"]:checked') || {}).value || '';

		// Build FormData to avoid CORS preflight (no custom headers)
		const formData = new FormData();
		formData.append('name', name);
		formData.append('email', email);
		formData.append('sensesSound', selectedSound);
		formData.append('definingMoment', definingMoment);
		formData.append('hiddenGem', hiddenGem);
		formData.append('foodChoice', selectedFood);
		formData.append('surprise', surprise);
		formData.append('futureChallenge', futureChallenge);
		formData.append('submittedAt', new Date().toISOString());

		const submitBtn = form.querySelector('button[type="submit"]');
		const originalBtnText = submitBtn ? submitBtn.textContent : '';
		if (submitBtn) {
			submitBtn.disabled = true;
			submitBtn.textContent = 'Submitting...';
		}

		try {
			const response = await fetch(scriptURL, {
				method: 'POST',
				// Do NOT set headers; let browser send multipart/form-data
				body: formData
			});

			if (!response.ok) {
				const errorText = await response.text().catch(() => '');
				console.error('Apps Script error response:', response.status, errorText);
				throw new Error(`Request failed with status ${response.status}`);
			}

			// If Apps Script returns JSON, check success flag
			let result = null;
			const text = await response.text();
			try { result = JSON.parse(text); } catch (_) { /* non-JSON response */ }
			if (result && result.success === false) {
				console.error('Apps Script reported failure:', result);
				throw new Error('Server reported failure');
			}

			// Show thank you message with user's name and hide the form
			if (userNameSpan) userNameSpan.textContent = name;
			if (form) form.classList.add('hidden');
			if (thankYouMessage) thankYouMessage.classList.remove('hidden');
			form.reset();
		} catch (error) {
			console.error('Submission error:', error);
			alert('Sorry, something went wrong while saving your response. Please try again.');
		} finally {
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.textContent = originalBtnText;
			}
		}
	});
});