const menuButton = document.querySelector('.menu-button');
const mobileMenu = document.querySelector('.mobile-menu');
const menuClose = document.querySelector('.menu-close');
const mobileLinks = document.querySelectorAll('.mobile-menu a');
const subscribeForm = document.querySelector('.subscribe-form');
const emailInput = document.querySelector('#email');
const formMessage = document.querySelector('.form-message');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  mobileMenu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  menuButton.querySelector('[aria-hidden="true"]').textContent = open ? '关闭' : '菜单';
  menuButton.querySelector('.sr-only').textContent = open ? '关闭导航菜单' : '打开导航菜单';
  if (open) menuClose.focus();
}

menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menuClose.addEventListener('click', () => {
  setMenu(false);
  menuButton.focus();
});

mobileLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }

  if (event.key === 'Tab' && menuButton.getAttribute('aria-expanded') === 'true') {
    const focusable = [...mobileMenu.querySelectorAll('button, a[href]')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

subscribeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!emailInput.validity.valid) {
    emailInput.setAttribute('aria-invalid', 'true');
    formMessage.textContent = '请输入有效的邮箱地址。';
    emailInput.focus();
    return;
  }
  emailInput.removeAttribute('aria-invalid');
  subscribeForm.classList.add('is-success');
  formMessage.textContent = `已记录 ${emailInput.value}。完整议程将在发布后寄给你。`;
});

emailInput.addEventListener('input', () => {
  emailInput.removeAttribute('aria-invalid');
  formMessage.textContent = '';
});
