function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

function renderStars(rating) {
  const safe = Math.max(0, Math.min(5, Number(rating) || 0));
  return '★'.repeat(safe) + '☆'.repeat(5 - safe);
}

module.exports = {
  formatRupiah,
  renderStars
};