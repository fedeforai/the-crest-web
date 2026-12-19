/* The Crest Guild — Formspree helpers */
(function () {
  var lang = (document.documentElement.lang || 'it').slice(0, 2).toLowerCase();
  if (lang !== 'en' && lang !== 'fr') lang = 'it';
  var T = {
    it: {
      sent: 'Inviato', sending: 'Invio in corso…',
      success: 'Richiesta inviata. Ti rispondiamo entro 48 ore.',
      successCand: 'Candidatura inviata. Ti rispondiamo entro 48 ore lavorative.',
      failed: 'Invio non riuscito. Riprova tra poco o scrivici di nuovo.',
      invalidEmail: 'Inserisci un’email valida.',
      required: 'Compila i campi obbligatori: ',
      notConfigured: 'Form non configurato: inserisci il Form ID Formspree in assets/config.js.',
      form: 'Candidati via form'
    },
    en: {
      sent: 'Sent', sending: 'Sending…',
      success: 'Request sent. We reply within 48 hours.',
      successCand: 'Application sent. We reply within 48 working hours.',
      failed: 'Sending failed. Please try again shortly.',
      invalidEmail: 'Please enter a valid email.',
      required: 'Please fill in the required fields: ',
      notConfigured: 'Form not configured: add the Formspree Form ID in assets/config.js.',
      form: 'Apply via form'
    },
    fr: {
      sent: 'Envoyé', sending: 'Envoi en cours…',
      success: 'Demande envoyée. Nous répondons sous 48 heures.',
      successCand: 'Candidature envoyée. Nous répondons sous 48 heures ouvrées.',
      failed: 'L’envoi a échoué. Réessayez dans un instant.',
      invalidEmail: 'Veuillez entrer un email valide.',
      required: 'Veuillez remplir les champs obligatoires : ',
      notConfigured: 'Formulaire non configuré : ajoutez l’ID Formspree dans assets/config.js.',
      form: 'Candidater via le formulaire'
    }
  }[lang];

  function endpoint(formId) {
    if (!formId || formId.indexOf('REPLACE_') === 0) return null;
    return 'https://formspree.io/f/' + formId;
  }

  function setStatus(el, type, message) {
    if (!el) return;
    el.hidden = !message;
    el.className = 'form-status' + (type ? ' is-' + type : '');
    while (el.firstChild) el.removeChild(el.firstChild);
    if (type === 'success') {
      var badge = document.createElement('span');
      badge.className = 'state state-active';
      badge.textContent = T.sent;
      el.appendChild(badge);
      el.appendChild(document.createTextNode(' ' + (message || '')));
    } else {
      el.textContent = message || '';
    }
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  }

  function serialize(form) {
    var data = new FormData(form);
    var obj = {};
    data.forEach(function (value, key) {
      obj[key] = value;
    });
    return obj;
  }

  window.crestSubmitFormspree = function (opts) {
    var form = opts.form;
    var formId = opts.formId;
    var statusEl = opts.statusEl;
    var submitBtn = opts.submitBtn;
    var onSuccess = opts.onSuccess;
    var trackName = opts.trackName || 'lead_submit';
    var trackParams = opts.trackParams || {};

    var url = endpoint(formId);
    if (!url) {
      setStatus(
        statusEl,
        'error',
        T.notConfigured
      );
      return Promise.resolve(false);
    }

    var gotcha = form.querySelector('[name="_gotcha"]');
    if (gotcha && gotcha.value) {
      return Promise.resolve(true);
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
    }
    setStatus(statusEl, 'pending', T.sending);

    return fetch(url, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('submit_failed');
        if (typeof window.crestTrack === 'function') {
          window.crestTrack(trackName, trackParams);
        }
        setStatus(statusEl, 'success', opts.successMessage || T.success);
        if (onSuccess) onSuccess(serialize(form));
        return true;
      })
      .catch(function () {
        setStatus(
          statusEl,
          'error',
          T.failed
        );
        return false;
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
        }
      });
  };

  window.crestInitCandidaturaForm = function () {
    var form = document.getElementById('candidaturaForm');
    if (!form) return;

    var cfg = window.CREST_CONFIG || {};
    var statusEl = document.getElementById('candidaturaStatus');
    var submitBtn = form.querySelector('[type="submit"]');

    var params = new URLSearchParams(window.location.search);
    var rank = params.get('rank');
    var intent = params.get('intent');
    var rankField = form.querySelector('[name="rank"]');
    var intentField = form.querySelector('[name="intent"]');
    if (rank && rankField) rankField.value = rank;
    if (intent && intentField) intentField.value = intent;
    if (rank) {
      var rankSelect = form.querySelector('[name="situazione"]');
      if (rankSelect) {
        var match = null;
        Array.prototype.forEach.call(rankSelect.options, function (o) {
          if (o.value === rank || o.value.toLowerCase() === String(rank).toLowerCase()) match = o.value;
        });
        if (match) rankSelect.value = match;
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = [];
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (f) {
        if (typeof f.value === 'string' && f.type !== 'email') f.value = f.value.trim() ? f.value : '';
        if (!f.checkValidity()) {
          f.setAttribute('aria-invalid', 'true');
          invalid.push(f);
        } else {
          f.removeAttribute('aria-invalid');
        }
      });
      if (invalid.length) {
        var first = invalid[0];
        if (invalid.length === 1 && first.type === 'email' && first.value) {
          setStatus(statusEl, 'error', T.invalidEmail);
        } else {
          var names = invalid.map(function (f) {
            var lab = form.querySelector('label[for="' + f.id + '"]');
            return lab ? lab.textContent.trim() : f.name;
          });
          setStatus(statusEl, 'error', T.required + names.join(', ') + '.');
        }
        first.focus();
        return;
      }

      window.crestSubmitFormspree({
        form: form,
        formId: cfg.FORMSPREE_CANDIDATURA,
        statusEl: statusEl,
        submitBtn: submitBtn,
        trackName: 'lead_submit',
        trackParams: { form_name: 'candidatura' },
        successMessage: T.successCand,
        onSuccess: function () {
          form.reset();
          if (rank && rankField) rankField.value = rank;
          if (intent && intentField) intentField.value = intent;
        }
      });
    });
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-intent]');
    if (!a) return;
    var field = document.getElementById('intentField');
    if (field) field.value = a.getAttribute('data-intent');
  });

  document.addEventListener('DOMContentLoaded', function () {
    window.crestInitCandidaturaForm();

    var contact = document.getElementById('footerContact');
    if (contact) {
      var cfg = window.CREST_CONFIG || {};
      if (cfg.CONTACT_EMAIL) {
        contact.href = 'mailto:' + cfg.CONTACT_EMAIL;
        contact.textContent = cfg.CONTACT_EMAIL;
      } else {
        contact.href = 'pathways.html#candidati';
        contact.textContent = T.form;
      }
    }
  });
})();
