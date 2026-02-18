(function () {
  const e = React.createElement;

  function parseJsonScript(id) {
    const node = document.getElementById(id);
    if (!node || !node.textContent) {
      return null;
    }

    try {
      return JSON.parse(node.textContent);
    } catch (err) {
      return null;
    }
  }

  function mfaNotice(title, body, actionHref, actionText) {
    return e(
      'div',
      { className: 'auth-container fade-in' },
      e('h1', { className: 'auth-title' }, title),
      e(
        'div',
        { className: 'auth-form' },
        e('p', { className: 'mb-3 text-muted' }, body),
        e('a', { className: 'btn btn-primary', href: actionHref }, actionText)
      )
    );
  }

  function mountNavbar() {
    const root = document.getElementById('navbar-root');
    if (!root) {
      return;
    }

    const isAuthenticated = root.dataset.isAuthenticated === 'true';
    const isOtpVerified = root.dataset.isOtpVerified === 'true';
    const homeUrl = root.dataset.homeUrl || '/';
    const registerUrl = root.dataset.registerUrl || '/register/';
    const logoutUrl = root.dataset.logoutUrl || '/logout/';
    const csrfToken = root.dataset.csrfToken || '';
    const loginUrl = root.dataset.loginUrl || '/account/login/';
    const mfaSetupUrl = root.dataset.mfaSetupUrl || '/account/setup/';

    const navItems = isAuthenticated
      ? [
          ...(isOtpVerified ? [] : [{ href: mfaSetupUrl, label: 'Setup MFA', type: 'link' }]),
          { href: logoutUrl, label: 'Logout', type: 'logout' },
        ]
      : [
          { href: loginUrl, label: 'Login', type: 'link' },
          { href: registerUrl, label: 'Register', type: 'link' },
        ];

    ReactDOM.createRoot(root).render(
      e(
        'nav',
        { className: 'navbar navbar-expand-lg navbar-dark modern-navbar' },
        e(
          'div',
          { className: 'container-fluid' },
          e('a', { className: 'navbar-brand brand-mark', href: homeUrl }, 'ClientSphere'),
          e(
            'button',
            {
              className: 'navbar-toggler',
              type: 'button',
              'data-bs-toggle': 'collapse',
              'data-bs-target': '#navbarSupportedContent',
              'aria-controls': 'navbarSupportedContent',
              'aria-expanded': 'false',
              'aria-label': 'Toggle navigation',
            },
            e('span', { className: 'navbar-toggler-icon' })
          ),
          e(
            'div',
            { className: 'collapse navbar-collapse justify-content-end', id: 'navbarSupportedContent' },
            e(
              'ul',
              { className: 'navbar-nav gap-lg-2' },
              navItems.map(function (item) {
                if (item.type === 'logout') {
                  return e(
                    'li',
                    { className: 'nav-item', key: item.label },
                    e(
                      'form',
                      { method: 'post', action: item.href, className: 'd-inline' },
                      csrfToken
                        ? e('input', { type: 'hidden', name: 'csrfmiddlewaretoken', value: csrfToken })
                        : null,
                      e('button', { type: 'submit', className: 'nav-link nav-link-button' }, item.label)
                    )
                  );
                }

                return e(
                  'li',
                  { className: 'nav-item', key: item.label },
                  e('a', { className: 'nav-link', href: item.href }, item.label)
                );
              })
            )
          )
        )
      )
    );
  }

  function mountHome() {
    const root = document.getElementById('home-root');
    if (!root) {
      return;
    }

    const data = parseJsonScript('home-records-data') || [];
    const canViewRecords = root.dataset.canViewRecords === 'true';
    const needsMfaSetup = root.dataset.needsMfaSetup === 'true';
    const loginUrl = root.dataset.loginUrl || '/account/login/';
    const mfaSetupUrl = root.dataset.mfaSetupUrl || '/account/setup/';

    if (canViewRecords) {
      const headers = ['Id', 'Name', 'City', 'State', 'Address', 'Zipcode', 'Email', 'Phone', 'Created at'];
      ReactDOM.createRoot(root).render(
        e(
          'section',
          { className: 'page-shell fade-in' },
          e(
            'div',
            { className: 'table-card' },
            e(
              'div',
              { className: 'table-responsive' },
              e(
                'table',
                { className: 'table table-striped table-hover table-bordered align-middle modern-table mb-0' },
                e(
                  'thead',
                  { className: 'table-custom' },
                  e(
                    'tr',
                    null,
                    headers.map(function (header) {
                      return e('th', { key: header, scope: 'col' }, header);
                    })
                  )
                ),
                e(
                  'tbody',
                  null,
                  data.length
                    ? data.map(function (record) {
                        return e(
                          'tr',
                          { key: record.id },
                          e('td', null, record.id),
                          e('td', null, record.first_name + ' ' + record.last_name),
                          e('td', null, record.city),
                          e('td', null, record.state),
                          e('td', null, record.address),
                          e('td', null, record.zipcode),
                          e('td', null, record.email),
                          e('td', null, record.phone),
                          e('td', null, record.created_at)
                        );
                      })
                    : e(
                        'tr',
                        null,
                        e('td', { colSpan: 9, className: 'text-center py-4' }, 'No records found.')
                      )
                )
              )
            )
          )
        )
      );
      return;
    }

    if (needsMfaSetup) {
      ReactDOM.createRoot(root).render(
        mfaNotice(
          'Secure Your Account',
          'Your account is logged in but MFA is not configured yet. Complete setup to access client records.',
          mfaSetupUrl,
          'Set Up MFA'
        )
      );
      return;
    }

    ReactDOM.createRoot(root).render(
      mfaNotice(
        'Sign In',
        'Use secure login with MFA (TOTP + backup codes).',
        loginUrl,
        'Login with MFA'
      )
    );
  }

  function mountRegister() {
    const root = document.getElementById('register-root');
    if (!root) {
      return;
    }

    const data = parseJsonScript('register-data') || {};
    const formAction = root.dataset.formAction || '/register/';
    const csrfToken = root.dataset.csrfToken || '';

    ReactDOM.createRoot(root).render(
      e(
        'div',
        { className: 'auth-container fade-in' },
        e('h1', { id: 'registerTitle', className: 'auth-title' }, 'Register'),
        e(
          'form',
          { method: 'post', action: formAction, className: 'auth-form' },
          csrfToken
            ? e('input', { type: 'hidden', name: 'csrfmiddlewaretoken', value: csrfToken })
            : null,
          data.has_errors
            ? e(
                'div',
                { className: 'alert alert-warning alert-dismissible fade show', role: 'alert' },
                e('strong', null, 'Your Form Has Errors'),
                data.errors && data.errors.length
                  ? e(
                      'ul',
                      { className: 'mb-0 mt-2' },
                      data.errors.map(function (errorText, idx) {
                        return e('li', { key: 'err-' + idx }, errorText);
                      })
                    )
                  : null,
                e('button', {
                  type: 'button',
                  className: 'btn-close',
                  'data-bs-dismiss': 'alert',
                  'aria-label': 'Close',
                })
              )
            : null,
          e('div', { dangerouslySetInnerHTML: { __html: data.form_html || '' } }),
          e('button', { type: 'submit', className: 'btn btn-secondary' }, 'Register')
        )
      )
    );
  }

  function mountRecord() {
    const root = document.getElementById('record-root');
    if (!root) {
      return;
    }

    const record = parseJsonScript('record-data');

    if (!record) {
      ReactDOM.createRoot(root).render(e('h1', null, 'Customer record'));
      return;
    }

    const rows = [
      ['ID', record.id],
      ['Name', record.first_name + ' ' + record.last_name],
      ['Email', record.email],
      ['Phone', record.phone],
      ['Address', record.address],
      ['City', record.city],
      ['State', record.state],
      ['Zipcode', record.zipcode],
      ['Created at', record.created_at],
    ];

    ReactDOM.createRoot(root).render(
      e(
        'div',
        { className: 'page-shell fade-in' },
        e('h1', { id: 'registerTitle', className: 'auth-title mb-4' }, 'Customer Record'),
        e(
          'div',
          { className: 'record-card' },
          e(
            'table',
            { className: 'table table-striped table-bordered modern-table mb-0' },
            e(
              'tbody',
              null,
              rows.map(function (row) {
                return e(
                  'tr',
                  { key: row[0] },
                  e('th', { className: 'w-25' }, row[0]),
                  e('td', null, row[1])
                );
              })
            )
          )
        )
      )
    );
  }

  document.addEventListener('DOMContentLoaded', function () {
    mountNavbar();
    mountHome();
    mountRegister();
    mountRecord();
  });
})();
