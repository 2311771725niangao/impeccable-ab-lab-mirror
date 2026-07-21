'use strict';

const menuButton = document.querySelector('.menu-toggle');
const menuLabel = menuButton.querySelector('.sr-only');
const navigation = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const signupForm = document.querySelector('.signup-form');
const emailInput = document.querySelector('#email');
const formStatus = document.querySelector('.form-status');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? '关闭导航菜单' : '打开导航菜单';
  menuButton.querySelector('[aria-hidden="true"]').textContent = open ? '关闭' : '菜单';
}

menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('is-open')));

navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    setMenu(false);
    menuButton.focus();
  }
});

window.matchMedia('(min-width: 761px)').addEventListener('change', (event) => {
  if (event.matches) setMenu(false);
});

signupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!validEmail) {
    formStatus.textContent = '请输入有效的邮箱地址。';
    formStatus.className = 'form-status error';
    emailInput.setAttribute('aria-invalid', 'true');
    emailInput.focus();
    return;
  }

  emailInput.setAttribute('aria-invalid', 'false');
  formStatus.textContent = '已收到。Morrow Notes 将在下一次更新时抵达你的邮箱。';
  formStatus.className = 'form-status success';
  signupForm.reset();
});
