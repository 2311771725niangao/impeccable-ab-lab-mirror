const toast = document.querySelector('#toast');
const exportButton = document.querySelector('#export');
const monthSelect = document.querySelector('#month');
const alerts = document.querySelector('#alerts');
const tableWrap = document.querySelector('.table-wrap');
let toastTimer;

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 1600);
}

exportButton.addEventListener('click', () => showToast('报告已导出'));

monthSelect.addEventListener('change', (event) => {
  showToast(`已切换到 ${event.target.value}`);
});

alerts.addEventListener('change', (event) => {
  showToast(event.target.checked ? '异常提醒已开启' : '异常提醒已关闭');
});

tableWrap.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  tableWrap.scrollLeft += event.key === 'ArrowRight' ? 160 : -160;
});
