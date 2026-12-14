const publicationForm = document.querySelector('#article-editor');
const publicationSnackbar = document.querySelector('#publish-snackbar');
const publicationMessage = document.querySelector('#publish-snackbar-message');

if (publicationForm && publicationSnackbar && publicationMessage) {
  const publishButton = publicationForm.querySelector('button[value="publish"]');
  const draftButton = publicationForm.querySelector('button[value="draft"]');
  const closeSnackbar = document.querySelector('#publish-snackbar-close');
  const publishLabel = publishButton.textContent;
  const initiallyPublished = publicationForm.dataset.published === 'true';
  let publishing = false;

  if (initiallyPublished) {
    publishButton.disabled = true;
    publishButton.textContent = 'გამოქვეყნებულია';
  }

  function enablePublication() {
    if (publishing) return;
    publishButton.disabled = false;
    publishButton.textContent = publishLabel;
  }

  publicationForm.addEventListener('input', enablePublication);
  publicationForm.addEventListener('change', enablePublication);
  closeSnackbar.addEventListener('click', () => {
    publicationSnackbar.hidden = true;
  });

  publicationForm.addEventListener('submit', event => {
    if (publishing) {
      event.preventDefault();
      return;
    }
    if (event.submitter !== publishButton) return;

    // Disabled submit buttons are omitted when the browser builds the POST body.
    const action = document.createElement('input');
    action.type = 'hidden';
    action.name = publishButton.name;
    action.value = publishButton.value;
    publicationForm.append(action);
    publishing = true;
    publishButton.disabled = true;
    draftButton.disabled = true;
    publishButton.textContent = 'ქვეყნდება…';
    publicationSnackbar.hidden = false;
    publicationMessage.textContent = 'სტატია ქვეყნდება…';
  });

  // Browsers can restore the previous form from the back/forward cache.
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !publishing) return;
    publishing = false;
    draftButton.disabled = false;
    publicationForm.querySelector('input[name="publication"]')?.remove();
    publicationSnackbar.hidden = true;
    enablePublication();
  });
}
