// Utility function to display error messages in the UI
function showError(message: string) {
    const errorElement = document.querySelector("span#error");
    if (!errorElement) return;
    errorElement.textContent = message;
    errorElement.classList.remove("hidden");
    // Clear error message after 5 seconds
    setTimeout(() => {
        errorElement.textContent = "";
        errorElement.classList.add("hidden");
    }, 5000);
}

function compareDate(dateString: string): number {
    const date = new Date(dateString);
    const now = new Date();
    if (date > now)
        return 0;
    else if (date < now)
        return 1;
    else
        return 2;
}

export default { showError, compareDate };