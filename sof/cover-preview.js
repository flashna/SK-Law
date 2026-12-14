const coverInput = document.querySelector('input[name="cover"]');
const coverPreview = document.querySelector('#admin-cover-preview');
if (coverInput && coverPreview) {
  const removeCover = document.querySelector('input[name="remove_cover"]');
  const coverStatus = document.querySelector('.admin-cover-status');
  const savedCover = coverPreview.getAttribute('src');
  const maxBytes = Number(coverInput.dataset.maxBytes);
  const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
  let previewUrl;

  function updateCoverPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = undefined;
    }

    const file = coverInput.files[0];
    const valid = !file || (file.size > 0 && file.size <= maxBytes && (!file.type || imageTypes.includes(file.type)));
    coverInput.setCustomValidity(valid ? '' : 'აირჩიე JPG, PNG ან WebP ფოტო, მაქსიმუმ 4 მბ.');

    if (file && valid) {
      previewUrl = URL.createObjectURL(file);
      if (removeCover) removeCover.checked = false;
      coverStatus.textContent = 'ახალი ფოტო სტატიის შენახვის შემდეგ შეიცვლება.';
    } else {
      coverStatus.textContent = coverInput.validationMessage;
    }

    const source = previewUrl || (!removeCover?.checked && savedCover);
    if (source) coverPreview.src = source;
    else coverPreview.removeAttribute('src');
    coverPreview.hidden = !source;
  }

  coverInput.addEventListener('change', updateCoverPreview);
  removeCover?.addEventListener('change', () => {
    if (removeCover.checked) coverInput.value = '';
    updateCoverPreview();
  });
}
