/**
 * ちくわ学園 — script.js
 * 機能：
 *   1. ハンバーガーメニュー開閉
 *   2. モバイルメニューリンククリックで閉じる
 *   3. スクロール検知ヘッダーシャドウ
 *   4. IntersectionObserver によるスクロール入場アニメーション
 *   5. FAQ アコーディオン
 *   6. お問い合わせフォームバリデーション & 疑似送信
 */

(function () {
  'use strict';

  /* ----------------------------------------------------------------
     1. ハンバーガーメニュー
     ---------------------------------------------------------------- */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu   = document.getElementById('mobileMenu');

  if (hamburgerBtn && mobileMenu) {

    hamburgerBtn.addEventListener('click', () => {
      const isOpen = hamburgerBtn.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open', isOpen);
      hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden',     String(!isOpen));

      // スクロールロック（メニュー開放中）
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // メニュー内リンクをクリックしたら閉じる
    mobileMenu.querySelectorAll('.mobile-menu__link').forEach(link => {
      link.addEventListener('click', () => {
        hamburgerBtn.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });

    // ESC キーで閉じる
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        hamburgerBtn.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        hamburgerBtn.focus();
      }
    });
  }

  /* ----------------------------------------------------------------
     2. ヘッダー スクロール検知シャドウ
     ---------------------------------------------------------------- */
  const header = document.querySelector('.header');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // 初期チェック
  }

  /* ----------------------------------------------------------------
     3. IntersectionObserver — スクロール入場アニメーション
     ---------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.js-reveal');

  if (revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target); // 一度表示したら監視解除
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealEls.forEach(el => observer.observe(el));
  }

  /* ----------------------------------------------------------------
     4. FAQ アコーディオン
     ---------------------------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const btn    = item.querySelector('.faq-item__btn');
    const answer = item.querySelector('.faq-item__a');

    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';

      // 他のアイテムを閉じる
      faqItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('is-open');
          const otherBtn = other.querySelector('.faq-item__btn');
          const otherAns = other.querySelector('.faq-item__a');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherAns) otherAns.hidden = true;
        }
      });

      // 現在のアイテムをトグル
      const nextState = !isExpanded;
      btn.setAttribute('aria-expanded', String(nextState));
      answer.hidden = !nextState;
      item.classList.toggle('is-open', nextState);
    });
  });

  /* ----------------------------------------------------------------
     5. お問い合わせフォーム バリデーション & 疑似送信
     ---------------------------------------------------------------- */
  const contactForm  = document.getElementById('contactForm');
  const formSuccess  = document.getElementById('formSuccess');

  if (contactForm) {

    // フィールドごとのリアルタイムバリデーション
    const validateField = (input) => {
      const errorEl = input.parentElement.querySelector('.form-error');
      let message = '';

      if (input.required && !input.value.trim()) {
        message = 'このフィールドは必須です。';
      } else if (input.type === 'email' && input.value.trim()) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(input.value.trim())) {
          message = '有効なメールアドレスを入力してください。';
        }
      }

      input.classList.toggle('is-error', message.length > 0);
      if (errorEl) errorEl.textContent = message;

      return message.length === 0;
    };

    // フォーカスが外れたタイミングで検証
    contactForm.querySelectorAll('.form-input, .form-textarea').forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('is-error')) validateField(field);
      });
    });

    // 送信
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // 全フィールドを検証
      const requiredFields = contactForm.querySelectorAll('[required]');
      let isValid = true;

      requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
      });

      if (!isValid) {
        // 最初のエラーフィールドにフォーカス
        const firstError = contactForm.querySelector('.is-error');
        if (firstError) firstError.focus();
        return;
      }

      // 送信ボタンを無効化（二重送信防止）
      const submitBtn = contactForm.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = '送信中...';

      // 疑似的な非同期処理（実際はサーバー送信に差し替え）
      setTimeout(() => {
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = '送信する';

        if (formSuccess) {
          formSuccess.hidden = false;
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

          // 5秒後に非表示
          setTimeout(() => { formSuccess.hidden = true; }, 6000);
        }
      }, 1200);
    });
  }

  /* ----------------------------------------------------------------
     6. ナビリンク スムーズスクロール（href="#xxx" 対応）
     ---------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      // ヘッダー高さを考慮してオフセット
      const headerHeight = header ? header.offsetHeight : 0;
      const targetY = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

})();