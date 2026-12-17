(function () {
  'use strict';

  const SESSION_STORAGE_KEY = 'ais_post_session_v3';
  const VALID_SCREENS = [
    'home',
    'login',
    'order-new',
    'orders',
    'courier',
    'order-view',
    'order-edit',
    'delete',
    'analytics',
    'admin',
    'error'
  ];

  class Controller {
    constructor(orderModel, userModel, view) {
      this._orders = orderModel;
      this._users = userModel;
      this._view = view;
      this._modalHandler = null;
      this._deleteReturnScreen = 'orders';
    }

    init() {
      this._orders.restore();
      this._users.restore();
      this._restoreSession();
      this._bindEvents();
      this._view.renderAll();
      this._handleRoute();
    }

    _restoreSession() {
      let saved = null;
      try {
        const rawLocal = localStorage.getItem(SESSION_STORAGE_KEY);
        const rawSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
        const raw = rawLocal || rawSession;
        if (raw) {
          saved = JSON.parse(raw);
        }
      } catch (err) {
        saved = null;
      }

      if (saved && saved.userId) {
        const freshUser = this._users.getUserById(saved.userId);
        if (freshUser && freshUser.status === 'Активен') {
          this._view.setUser(freshUser);
          return;
        }
        this._clearSessionStorage();
      }
      this._view.setUser(null);
    }

    _saveSession(user, remember) {
      this._clearSessionStorage();
      if (!user) return;
      const payload = JSON.stringify({ userId: user.id });
      try {
        if (remember) {
          localStorage.setItem(SESSION_STORAGE_KEY, payload);
        } else {
          sessionStorage.setItem(SESSION_STORAGE_KEY, payload);
        }
      } catch (err) {
        // Ignore storage errors in restricted environments
      }
    }

    _clearSessionStorage() {
      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } catch (err) {
        // Ignore storage errors
      }
    }

    _bindEvents() {
      window.addEventListener('hashchange', () => this._handleRoute());

      // Header logout & footer logout
      document.querySelector('.header-actions').addEventListener('click', event => {
        const btn = event.target.closest('[data-auth-action="logout"]');
        if (btn) {
          this._logout();
        }
      });

      const footerLinks = document.querySelector('.footer-links');
      if (footerLinks) {
        footerLinks.addEventListener('click', event => {
          const authLink = event.target.closest('[data-footer-auth]');
          if (authLink && this._view.getUser()) {
            event.preventDefault();
            this._logout();
          }
        });
      }

      // Login screen: submit & quick-fill demo accounts
      const loginForm = document.getElementById('login-form');
      if (loginForm) {
        loginForm.addEventListener('submit', event => this._onLoginSubmit(event));
      }
      const demoGrid = document.getElementById('demo-accounts-grid');
      if (demoGrid) {
        demoGrid.addEventListener('click', event => {
          const btn = event.target.closest('[data-demo-login]');
          if (!btn) return;
          document.getElementById('login-email').value = btn.dataset.demoLogin;
          document.getElementById('login-password').value = btn.dataset.demoPass;
          this._view.clearFormError('login-error');
        });
      }

      // Create order form
      const orderNewForm = document.getElementById('order-new-form');
      if (orderNewForm) {
        orderNewForm.addEventListener('input', () => this._view.updateNewOrderPreview());
        orderNewForm.addEventListener('change', () => this._view.updateNewOrderPreview());
        orderNewForm.addEventListener('submit', event => this._onCreateOrderSubmit(event));
        orderNewForm.addEventListener('reset', () => {
          this._view.clearFormError('order-new-error');
          setTimeout(() => this._view.prepareOrderNewForm(), 0);
        });
      }

      // Orders filter, sort, pagination, and delegated row actions
      const ordersFilterForm = document.getElementById('orders-filter-form');
      if (ordersFilterForm) {
        ordersFilterForm.addEventListener('submit', event => this._onOrdersFilterSubmit(event));
        ordersFilterForm.addEventListener('reset', () => {
          const prev = this._view.getFilterConfig();
          this._view.setFilterConfig({
            sortField: prev.sortField,
            sortDirection: prev.sortDirection,
            trackNumber: undefined,
            status: undefined,
            type: undefined,
            createdAt: undefined
          });
          setTimeout(() => this._view.renderOrders(true), 0);
        });
      }

      const sortBar = document.querySelector('#orders .sort-bar');
      if (sortBar) {
        sortBar.addEventListener('click', event => {
          const btn = event.target.closest('[data-sort]');
          if (!btn) return;
          const field = btn.dataset.sort;
          const prev = this._view.getFilterConfig();
          const nextDir = prev.sortField === field
            ? (prev.sortDirection === 'asc' ? 'desc' : 'asc')
            : (field === 'createdAt' ? 'desc' : 'asc');
          this._view.setFilterConfig({ ...prev, sortField: field, sortDirection: nextDir });
          this._view.renderOrders(true);
        });
      }

      const ordersTable = document.getElementById('orders-table');
      if (ordersTable) {
        ordersTable.addEventListener('click', event => this._onDelegatedAction(event));
      }

      const ordersLoadMore = document.getElementById('orders-load-more');
      if (ordersLoadMore) {
        ordersLoadMore.addEventListener('click', () => this._view.loadMoreOrders());
      }

      // Courier workspace tabs, filter, load more, and delegated actions
      const courierTabs = document.getElementById('courier-tabs');
      if (courierTabs) {
        courierTabs.addEventListener('click', event => {
          const btn = event.target.closest('[data-courier-tab]');
          if (!btn) return;
          this._view.setCourierTab(btn.dataset.courierTab);
          this._view.renderCourierWorkspace(true);
        });
      }

      const courierFilterForm = document.getElementById('courier-filter-form');
      if (courierFilterForm) {
        courierFilterForm.addEventListener('submit', event => {
          event.preventDefault();
          const track = document.getElementById('cf-track').value.trim();
          const addr = document.getElementById('cf-address').value.trim();
          const cfg = {};
          if (track) cfg.trackNumber = track;
          if (addr) cfg.recipientAddress = addr;
          this._view.setCourierFilter(cfg);
          this._view.renderCourierWorkspace(true);
        });
        courierFilterForm.addEventListener('reset', () => {
          this._view.setCourierFilter({});
          setTimeout(() => this._view.renderCourierWorkspace(true), 0);
        });
      }

      const courierTable = document.getElementById('courier-table');
      if (courierTable) {
        courierTable.addEventListener('click', event => this._onDelegatedAction(event));
      }

      const courierLoadMore = document.getElementById('courier-load-more');
      if (courierLoadMore) {
        courierLoadMore.addEventListener('click', () => this._view.loadMoreCourier());
      }

      // Order detail view delegated actions
      const orderViewScreen = document.getElementById('order-view');
      if (orderViewScreen) {
        orderViewScreen.addEventListener('click', event => this._onOrderViewClick(event));
      }

      // Edit order form
      const orderEditForm = document.getElementById('order-edit-form');
      if (orderEditForm) {
        orderEditForm.addEventListener('submit', event => this._onEditOrderSubmit(event));
      }

      // Delete confirmation form
      const deleteForm = document.getElementById('delete-form');
      if (deleteForm) {
        deleteForm.addEventListener('submit', event => this._onDeleteSubmit(event));
      }
      const deleteCancelBtn = document.getElementById('delete-cancel-btn');
      if (deleteCancelBtn) {
        deleteCancelBtn.addEventListener('click', () => {
          location.hash = `#${this._deleteReturnScreen}`;
        });
      }

      // Analytics form, exports, and 10-year archive cleanup
      const analyticsForm = document.getElementById('analytics-form');
      if (analyticsForm) {
        analyticsForm.addEventListener('submit', event => {
          event.preventDefault();
          this._view.setAnalyticsConfig({
            dateFrom: document.getElementById('a-from').value,
            dateTo: document.getElementById('a-to').value,
            branch: document.getElementById('a-branch').value
          });
          this._view.renderAnalytics();
          this._view.showToast('Аналитический отчёт обновлён.');
        });
        analyticsForm.addEventListener('reset', () => {
          setTimeout(() => {
            document.getElementById('a-from').value = '2026-01-01';
            document.getElementById('a-to').value = '2026-12-31';
            document.getElementById('a-branch').value = 'Вся организация';
            this._view.setAnalyticsConfig({
              dateFrom: '2026-01-01',
              dateTo: '2026-12-31',
              branch: 'Вся организация'
            });
            this._view.renderAnalytics();
            this._view.showToast('Параметры отчёта сброшены.');
          }, 0);
        });
      }

      const btnExportPdf = document.getElementById('btn-export-pdf');
      if (btnExportPdf) {
        btnExportPdf.addEventListener('click', () => this._exportAnalyticsPdf());
      }
      const btnExportExcel = document.getElementById('btn-export-excel');
      if (btnExportExcel) {
        btnExportExcel.addEventListener('click', () => this._exportAnalyticsCsv());
      }
      const btnPurge = document.getElementById('btn-purge-archive');
      if (btnPurge) {
        btnPurge.addEventListener('click', () => this._purgeExpiredOrders());
      }

      // Admin user management form and delegated table actions
      const userForm = document.getElementById('user-form');
      if (userForm) {
        userForm.addEventListener('submit', event => this._onUserFormSubmit(event));
        userForm.addEventListener('reset', () => {
          setTimeout(() => this._view.resetUserForm(), 0);
        });
      }
      const userTable = document.getElementById('user-table');
      if (userTable) {
        userTable.addEventListener('click', event => this._onUserTableClick(event));
      }

      // Modal close & submit
      const modalBackdrop = document.getElementById('app-modal');
      const modalForm = document.getElementById('modal-form');
      if (modalBackdrop) {
        modalBackdrop.addEventListener('click', event => {
          if (event.target === modalBackdrop || event.target.closest('[data-modal-close]')) {
            this._modalHandler = null;
            this._view.closeModal();
          }
        });
      }
      if (modalForm) {
        modalForm.addEventListener('submit', event => {
          event.preventDefault();
          if (typeof this._modalHandler === 'function') {
            this._modalHandler(event);
          }
        });
      }
    }

    _handleRoute() {
      const rawHash = (location.hash || '#home').replace(/^#/, '');
      const screen = rawHash || 'home';
      const user = this._view.getUser();
      const role = user ? user.role : null;

      if (screen === 'logout') {
        this._logout();
        return;
      }

      if (!VALID_SCREENS.includes(screen)) {
        this._view.renderError(404, 'Страница не найдена', 'Указанный раздел не существует. Проверьте адрес и повторите переход.');
        return;
      }

      if (screen === 'error') {
        this._view.renderError(404, 'Страница не найдена', 'Демонстрация экрана ошибки 404 (или 500 при сбое сервиса).');
        return;
      }

      const publicScreens = ['home', 'login', 'error'];
      if (!user && !publicScreens.includes(screen)) {
        this._view.renderError(
          401,
          'Требуется авторизация',
          'Неавторизованным пользователям запрещён доступ к информации об отправлениях, перевозках и учётных записях. Пожалуйста, войдите в систему.',
          true
        );
        return;
      }

      if (screen === 'courier' && role !== 'Курьер') {
        this._view.renderError(
          403,
          'Доступ ограничен',
          'Маршрутный лист курьера доступен только пользователям с ролью «Курьер».'
        );
        return;
      }

      if (screen === 'orders' && role === 'Курьер') {
        this._view.renderError(
          403,
          'Доступ ограничен',
          'Для работы с курьерскими заказами используйте раздел «Маршрутный лист».'
        );
        return;
      }

      if ((screen === 'analytics' || screen === 'admin') && role !== 'Руководитель') {
        this._view.renderError(
          403,
          'Доступ ограничен',
          'Данный раздел доступен только пользователям с ролью «Руководитель».'
        );
        return;
      }

      if (screen === 'order-new' && (role === 'Курьер' || role === 'Руководитель')) {
        this._view.renderError(
          403,
          'Операция недоступна',
          `Для роли «${role}» оформление новых заявок отключено.`
        );
        return;
      }

      if (screen === 'order-view') {
        let id = this._view.getCurrentOrderId();
        let obj = id ? this._orders.getObj(id) : null;
        if (!obj) {
          const fallbackFilter = role === 'Курьер'
            ? { courierScope: 'all_courier', courierNameFilter: user.name }
            : this._view._buildOrdersQuery();
          const first = this._orders.getObjs(0, 1, fallbackFilter)[0];
          id = first ? first.id : null;
          obj = first || null;
        }
        if (!obj) {
          this._view.renderError(404, 'Отправление не найдено', 'Доступных отправлений для просмотра не найдено.');
          return;
        }
        if (!this._view.canViewOrder(obj)) {
          this._view.renderError(403, 'Доступ запрещён', 'У вас нет прав для просмотра информации по данному отправлению.');
          return;
        }
        this._view.renderDetail(id);
      }

      if (screen === 'order-edit') {
        const id = this._view.getEditOrderId() || this._view.getCurrentOrderId();
        const obj = id ? this._orders.getObj(id) : null;
        if (!obj) {
          this._view.renderError(404, 'Отправление не найдено', 'Выберите отправление для редактирования из списка.');
          return;
        }
        if (!this._view.canEditOrder(obj)) {
          this._view.renderError(
            403,
            'Редактирование запрещено',
            'Редактировать отправление может оператор отделения (до завершения заказа) либо клиент для своей заявки со статусом «Заявка создана».'
          );
          return;
        }
        this._view.renderEdit(id);
      }

      if (screen === 'delete') {
        const target = this._view.getDeleteTarget();
        if (!target) {
          const fallbackId = this._view.getCurrentOrderId();
          const fallbackObj = fallbackId ? this._orders.getObj(fallbackId) : null;
          if (fallbackObj && this._view.canDeleteOrder(fallbackObj)) {
            this._deleteReturnScreen = 'order-view';
            this._view.prepareDeleteOrder(fallbackId);
          } else {
            this._view.renderError(403, 'Удаление недоступно', 'Выберите запись, доступную для удаления.');
            return;
          }
        }
      }

      this._view.showScreen(screen);
    }

    _onLoginSubmit(event) {
      event.preventDefault();
      this._view.clearFormError('login-error');
      const login = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const remember = document.getElementById('login-remember').checked;

      if (!login || !password) {
        this._view.showFormError('login-error', 'Введите e-mail (или телефон) и пароль.');
        return;
      }

      const result = this._users.authenticate(login, password);
      if (!result.ok) {
        this._view.showFormError('login-error', result.error);
        return;
      }

      this._view.setUser(result.user);
      this._view._currentOrderId = null;
      this._view._editOrderId = null;
      this._view._editUserId = null;
      this._view._deleteTarget = null;
      this._saveSession(result.user, remember);
      this._view.setFilterConfig({ sortField: 'createdAt', sortDirection: 'desc' });
      this._view.renderAll();
      document.getElementById('login-password').value = '';
      this._view.showToast(`Добро пожаловать, ${result.user.name} (${result.user.role})`);

      if (result.user.role === 'Курьер') {
        location.hash = '#courier';
      } else if (result.user.role === 'Руководитель') {
        location.hash = '#analytics';
      } else {
        location.hash = '#orders';
      }
    }

    _logout() {
      this._clearSessionStorage();
      this._view.setUser(null);
      this._view._currentOrderId = null;
      this._view._editOrderId = null;
      this._view._editUserId = null;
      this._view._deleteTarget = null;
      this._view.setFilterConfig({ sortField: 'createdAt', sortDirection: 'desc' });
      this._view.renderAll();
      this._view.showToast('Вы вышли из учётной записи.');
      location.hash = '#home';
      this._handleRoute();
    }

    _onOrdersFilterSubmit(event) {
      event.preventDefault();
      const prev = this._view.getFilterConfig();
      const track = document.getElementById('f-track').value.trim();
      const status = document.getElementById('f-status').value;
      const type = document.getElementById('f-type').value;
      const date = document.getElementById('f-date').value;
      const next = {
        sortField: prev.sortField || 'createdAt',
        sortDirection: prev.sortDirection || 'desc'
      };
      if (track) next.trackNumber = track;
      if (status && status !== 'Все статусы') next.status = status;
      if (type && type !== 'Все типы') next.type = type;
      if (date) next.createdAt = date;
      this._view.setFilterConfig(next);
      this._view.renderOrders(true);
    }

    _onCreateOrderSubmit(event) {
      event.preventDefault();
      this._view.clearFormError('order-new-error');
      const currentUser = this._view.getUser();
      if (!currentUser || (currentUser.role !== 'Клиент' && currentUser.role !== 'Оператор отделения')) {
        this._view.showFormError('order-new-error', 'Недостаточно прав для оформления отправления.');
        return;
      }
      const form = event.currentTarget;

      const type = document.getElementById('new-type').value;
      const weight = Number.parseFloat(document.getElementById('new-weight').value);
      const dimensions = document.getElementById('new-size').value.trim();
      const declaredValue = Number.parseFloat(document.getElementById('new-value').value);
      const description = document.getElementById('new-description').value.trim();
      const senderName = document.getElementById('new-sender-name').value.trim();
      const senderPhone = document.getElementById('new-sender-phone').value.trim();
      const senderAddress = document.getElementById('new-sender-address').value.trim();
      const senderIndex = document.getElementById('new-sender-index').value.trim();
      const senderEmail = document.getElementById('new-sender-email').value.trim();
      const recipientName = document.getElementById('new-recipient-name').value.trim();
      const recipientPhone = document.getElementById('new-recipient-phone').value.trim();
      const recipientAddress = document.getElementById('new-recipient-address').value.trim();
      const recipientIndex = document.getElementById('new-recipient-index').value.trim();
      const recipientEmail = document.getElementById('new-recipient-email').value.trim();
      const handoverMethod = form.querySelector('input[name="handover"]:checked').value;
      const deliveryMethod = form.querySelector('input[name="receipt"]:checked').value;
      const paymentMethod = form.querySelector('input[name="payment"]:checked').value;
      const branch = document.getElementById('new-branch').value;

      const validationError = this._validateOrderInput({
        weight,
        dimensions,
        declaredValue,
        description,
        senderName,
        senderPhone,
        senderAddress,
        senderIndex,
        senderEmail,
        recipientName,
        recipientPhone,
        recipientAddress,
        recipientIndex,
        recipientEmail,
        handoverMethod,
        deliveryMethod,
        paymentMethod
      });
      if (validationError) {
        this._view.showFormError('order-new-error', validationError);
        return;
      }

      const cost = this._view.calculateCost({
        type,
        weight,
        declaredValue,
        handover: handoverMethod,
        receipt: deliveryMethod
      });
      const now = new Date();
      const newOrder = {
        id: this._orders.generateNextId(),
        trackNumber: this._orders.generateTrackNumber(),
        description,
        createdAt: now,
        author: currentUser ? currentUser.name : `Гость (${senderName})`,
        type,
        status: 'Заявка создана',
        weight,
        dimensions,
        declaredValue,
        cost,
        senderName,
        senderPhone,
        senderAddress,
        senderIndex,
        senderEmail,
        recipientName,
        recipientPhone,
        recipientAddress,
        recipientIndex,
        recipientEmail,
        handoverMethod,
        deliveryMethod,
        paymentMethod,
        paymentStatus: 'Не оплачено',
        branch,
        courierCalled: false,
        smsNotified: false,
        history: [
          {
            status: 'Заявка создана',
            at: now,
            actor: currentUser ? currentUser.name : senderName,
            note: `Заявка оформлена (${handoverMethod} → ${deliveryMethod})`
          }
        ]
      };

      if (paymentMethod === 'Банковский перевод онлайн') {
        this._openOnlinePaymentModal(newOrder, true);
        return;
      }

      this._finalizeNewOrder(newOrder);
    }

    _finalizeNewOrder(newOrder) {
      if (!this._orders.addObj(newOrder)) {
        this._view.showFormError('order-new-error', 'Не удалось сохранить отправление. Проверьте поля формы.');
        return;
      }
      document.getElementById('order-new-form').reset();
      this._view.renderAll();
      this._view.renderDetail(newOrder.id);
      this._view.showToast(`Заявка ${newOrder.trackNumber} успешно создана.`);
      location.hash = '#order-view';
    }

    _onEditOrderSubmit(event) {
      event.preventDefault();
      this._view.clearFormError('order-edit-error');
      const id = this._view.getEditOrderId();
      const existing = id ? this._orders.getObj(id) : null;
      if (!existing || !this._view.canEditOrder(existing)) {
        this._view.showFormError('order-edit-error', 'Нет прав для редактирования данного отправления.');
        return;
      }

      const type = document.getElementById('edit-type').value;
      const weight = Number.parseFloat(document.getElementById('edit-weight').value);
      const dimensions = document.getElementById('edit-size').value.trim();
      const declaredValue = Number.parseFloat(document.getElementById('edit-value').value);
      const description = document.getElementById('edit-description').value.trim();
      const recipientName = document.getElementById('edit-recipient-name').value.trim();
      const recipientPhone = document.getElementById('edit-recipient-phone').value.trim();
      const recipientAddress = document.getElementById('edit-recipient-address').value.trim();
      const recipientIndex = document.getElementById('edit-recipient-index').value.trim();
      const recipientEmail = document.getElementById('edit-recipient-email').value.trim();
      const deliveryMethod = document.getElementById('edit-delivery').value;
      const paymentMethod = document.getElementById('edit-payment').value;
      const isOperator = this._view.getUser().role === 'Оператор отделения';
      const status = isOperator ? document.getElementById('edit-status').value : existing.status;
      const branch = isOperator ? document.getElementById('edit-branch').value : existing.branch;

      const err = this._validateOrderInput({
        weight,
        dimensions,
        declaredValue,
        description,
        senderName: existing.senderName,
        senderPhone: existing.senderPhone,
        senderAddress: existing.senderAddress,
        senderIndex: existing.senderIndex,
        senderEmail: existing.senderEmail,
        recipientName,
        recipientPhone,
        recipientAddress,
        recipientIndex,
        recipientEmail,
        handoverMethod: existing.handoverMethod || 'В отделении связи',
        deliveryMethod,
        paymentMethod
      });
      if (err) {
        this._view.showFormError('order-edit-error', err);
        return;
      }

      const cost = this._view.calculateCost({
        type,
        weight,
        declaredValue,
        handover: existing.handoverMethod || 'В отделении связи',
        receipt: deliveryMethod
      });

      const history = Array.isArray(existing.history) ? existing.history.slice() : [];
      history.push({
        status,
        at: new Date(),
        actor: this._view.getUser().name,
        note: 'Обновлены параметры отправления через форму редактирования'
      });

      const patch = {
        type,
        weight,
        dimensions,
        declaredValue,
        description,
        recipientName,
        recipientPhone,
        recipientAddress,
        recipientIndex,
        recipientEmail,
        deliveryMethod,
        paymentMethod,
        status,
        branch,
        cost,
        history
      };
      if (status === 'Доставлено' && !existing.deliveredAt) {
        patch.deliveredAt = new Date();
      }

      if (!this._orders.editObj(id, patch)) {
        this._view.showFormError('order-edit-error', 'Ошибка сохранения изменений.');
        return;
      }

      this._view.renderAll();
      this._view.renderDetail(id);
      this._view.showToast(`Отправление ${existing.trackNumber} обновлено.`);
      location.hash = '#order-view';
    }

    _onDeleteSubmit(event) {
      event.preventDefault();
      const target = this._view.getDeleteTarget();
      if (!target) return;

      if (target.kind === 'order') {
        const obj = this._orders.getObj(target.id);
        if (!obj || !this._view.canDeleteOrder(obj)) {
          this._view.showToast('Нет прав для удаления отправления.', 'error');
          return;
        }
        this._orders.removeObj(target.id);
        this._view._deleteTarget = null;
        if (this._view.getCurrentOrderId() === target.id) {
          this._view._currentOrderId = null;
        }
        this._view.renderAll();
        this._view.showToast(`Отправление ${obj.trackNumber} удалено.`);
        location.hash = '#orders';
      } else if (target.kind === 'user') {
        const currentUser = this._view.getUser();
        if (!currentUser || currentUser.role !== 'Руководитель' || currentUser.id === target.id) {
          this._view.showToast('Невозможно удалить активного администратора.', 'error');
          return;
        }
        const deletedUser = this._users.getUserById(target.id);
        this._users.removeUser(target.id);
        this._view._deleteTarget = null;
        this._view.renderUsers();
        this._view.showToast(`Пользователь ${deletedUser ? deletedUser.name : ''} удалён.`);
        location.hash = '#admin';
      }
    }

    _onDelegatedAction(event) {
      const trigger = event.target.closest('[data-action]');
      if (!trigger) return;
      const action = trigger.dataset.action;
      const id = trigger.dataset.id;
      if (!id) return;

      if (action === 'open') {
        if (this._view.renderDetail(id)) {
          location.hash = '#order-view';
        }
      } else if (action === 'edit') {
        const obj = this._orders.getObj(id);
        if (obj && this._view.canEditOrder(obj) && this._view.renderEdit(id)) {
          location.hash = '#order-edit';
        }
      } else if (action === 'remove') {
        const obj = this._orders.getObj(id);
        if (obj && this._view.canDeleteOrder(obj)) {
          this._deleteReturnScreen = 'orders';
          this._view.prepareDeleteOrder(id);
          location.hash = '#delete';
        }
      } else {
        this._executeOrderWorkflowAction(action, id);
      }
    }

    _onOrderViewClick(event) {
      const orderBtn = event.target.closest('[data-order-action]');
      if (orderBtn) {
        const type = orderBtn.dataset.orderAction;
        const id = this._view.getCurrentOrderId();
        if (!id) return;
        if (type === 'receipt') {
          this._openReceiptModal(id);
        } else if (type === 'edit') {
          event.preventDefault();
          if (this._view.renderEdit(id)) {
            location.hash = '#order-edit';
          }
        } else if (type === 'delete') {
          event.preventDefault();
          this._deleteReturnScreen = 'order-view';
          if (this._view.prepareDeleteOrder(id)) {
            location.hash = '#delete';
          }
        }
        return;
      }

      const actionBtn = event.target.closest('[data-action]');
      if (actionBtn) {
        this._executeOrderWorkflowAction(actionBtn.dataset.action, actionBtn.dataset.id);
      }
    }

    _executeOrderWorkflowAction(action, id) {
      const obj = this._orders.getObj(id);
      const user = this._view.getUser();
      if (!obj || !user || !this._view.canViewOrder(obj)) return;

      const history = Array.isArray(obj.history) ? obj.history.slice() : [];
      const now = new Date();

      if (user.role === 'Курьер') {
        const isFinished = obj.status === 'Доставлено' || obj.status === 'Возврат отправителю';
        if (action === 'courier-claim') {
          if (!this._view._isCourierAvailable(obj)) {
            this._view.showToast('Заказ недоступен для взятия в маршрутный лист.', 'error');
            return;
          }
          const isPickup = obj.handoverMethod === 'Вызвать курьера' && obj.status === 'Заявка создана';
          const nextStatus = isPickup ? 'В пути' : obj.status;
          history.push({
            status: nextStatus,
            at: now,
            actor: user.name,
            note: isPickup
              ? 'Курьер принял заказ на забор у отправителя'
              : 'Курьер принял заказ в маршрутный лист для доставки'
          });
          this._orders.editObj(id, { courierName: user.name, status: nextStatus, history });
          this._view.renderAll();
          this._view.showToast(`Заказ ${obj.trackNumber} добавлен в ваш маршрутный лист.`);
          return;
        }

        if (isFinished || obj.courierName !== user.name) {
          this._view.showToast('Действие доступно только для активных заказов вашего маршрута.', 'error');
          return;
        }

        if (action === 'courier-call') {
          history.push({
            status: obj.status,
            at: now,
            actor: user.name,
            note: `Выполнен предварительный звонок клиенту (${obj.recipientPhone}), согласовано время прибытия`
          });
          this._orders.editObj(id, { courierCalled: true, history });
          this._view.renderAll();
          this._view.showToast(`Предварительный звонок по ${obj.trackNumber} отмечен.`);
          return;
        }

        if (action === 'courier-pay') {
          this._openCourierPaymentModal(obj);
          return;
        }

        if (action === 'courier-deliver') {
          this._openCourierDeliverModal(obj);
          return;
        }

        if (action === 'courier-fail') {
          history.push({
            status: 'Готов к выдаче',
            at: now,
            actor: user.name,
            note: 'Неудачная попытка вручения: адресат отсутствует по адресу, отправление передано в ОПС'
          });
          this._orders.editObj(id, { status: 'Готов к выдаче', courierName: '', courierCalled: false, history });
          this._view.renderAll();
          this._view.showToast(`Зафиксирована неудачная попытка вручения по ${obj.trackNumber}.`);
          return;
        }

        if (action === 'courier-return') {
          this._openReturnReasonModal(obj, 'Курьер');
          return;
        }
      }

      if (user.role === 'Оператор отделения') {
        if (action === 'operator-accept') {
          if (obj.status !== 'Заявка создана') return;
          const patch = { status: 'В пути' };
          let note = 'Принято оператором в отделении связи и направлено по маршруту';
          if (obj.paymentMethod === 'Наличными при передаче' && obj.paymentStatus !== 'Оплачено') {
            patch.paymentStatus = 'Оплачено';
            patch.fiscalReceiptNo = `OPS-${obj.id}-${now.getFullYear()}`;
            note += ', оплата наличными принята в кассе ОПС';
          }
          history.push({ status: 'В пути', at: now, actor: user.name, note });
          patch.history = history;
          this._orders.editObj(id, patch);
          this._view.renderAll();
          this._view.showToast(`Отправление ${obj.trackNumber} принято и переведено в статус «В пути».`);
          return;
        }

        if (action === 'operator-arrived') {
          if (obj.status !== 'В пути') return;
          history.push({
            status: 'Готов к выдаче',
            at: now,
            actor: user.name,
            note: `Прибыло в ${obj.branch || 'ОПС'}. Отправлено SMS-уведомление на ${obj.recipientPhone}`
          });
          this._orders.editObj(id, { status: 'Готов к выдаче', smsNotified: true, history });
          this._view.renderAll();
          this._view.showToast(`SMS отправлено, ${obj.trackNumber} готов к выдаче.`);
          return;
        }

        if (action === 'operator-issue') {
          if (obj.status !== 'Готов к выдаче') return;
          const patch = {
            status: 'Доставлено',
            deliveredAt: now,
            archivedAt: now
          };
          let note = 'Выдано получателю в отделении связи после проверки документа';
          if (obj.paymentStatus !== 'Оплачено') {
            patch.paymentStatus = 'Оплачено';
            patch.fiscalReceiptNo = `OPS-${obj.id}-${now.getFullYear()}`;
            note += ', оплата принята в кассе';
          }
          history.push({ status: 'Доставлено', at: now, actor: user.name, note });
          patch.history = history;
          this._orders.editObj(id, patch);
          this._view.renderAll();
          this._view.showToast(`Отправление ${obj.trackNumber} выдано получателю.`);
          return;
        }

        if (action === 'operator-return') {
          if (obj.status !== 'Готов к выдаче') return;
          this._openReturnReasonModal(obj, 'Оператор');
          return;
        }
      }

      if (user.role === 'Клиент' && action === 'client-pay') {
        if (!this._view._isClientOwner(obj)) {
          this._view.showToast('Оплатить онлайн может только отправитель заказа.', 'error');
          return;
        }
        this._openOnlinePaymentModal(obj, false);
      }
    }

    _openOnlinePaymentModal(order, isNew) {
      const p1 = document.createElement('p');
      p1.textContent = `Платёжный шлюз банка · заказ ${order.trackNumber}`;
      const p2 = document.createElement('p');
      p2.textContent = `Сумма к списанию: ${this._view._money(order.cost)}`;
      const field = document.createElement('div');
      field.className = 'field';
      const label = document.createElement('label');
      label.setAttribute('for', 'modal-card-last4');
      label.textContent = 'Последние 4 цифры карты';
      const input = document.createElement('input');
      input.id = 'modal-card-last4';
      input.type = 'text';
      input.maxLength = 4;
      input.value = '4829';
      field.append(label, input);

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'submit';
      confirmBtn.className = 'btn btn-primary';
      confirmBtn.textContent = 'Подтвердить оплату';

      const failBtn = document.createElement('button');
      failBtn.type = 'button';
      failBtn.className = 'btn btn-danger';
      failBtn.textContent = 'Имитировать отказ банка';
      failBtn.addEventListener('click', () => {
        if (isNew) {
          order.paymentStatus = 'Не оплачено';
          order.history[0].note = 'Сбой авторизации платежа, оформлено без онлайн-оплаты (можно оплатить позже)';
          this._view.closeModal();
          this._modalHandler = null;
          this._finalizeNewOrder(order);
          this._view.showToast('Платёж отклонён банком. Заявка сохранена со статусом «Не оплачено».', 'error');
        } else {
          this._view.showFormError('modal-error', 'Банк отклонил транзакцию. Проверьте средства или попробуйте снова.');
        }
      });

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.dataset.modalClose = '1';
      cancelBtn.textContent = 'Отмена';

      this._modalHandler = () => {
        const digits = input.value.trim();
        if (!/^\d{4}$/.test(digits)) {
          this._view.showFormError('modal-error', 'Введите 4 цифры номера карты.');
          return;
        }
        const now = new Date();
        if (isNew) {
          order.paymentStatus = 'Оплачено';
          order.fiscalReceiptNo = `BNK-${order.id}-${digits}`;
          order.history[0].note = `Онлайн-оплата картой ****${digits} подтверждена`;
          this._view.closeModal();
          this._modalHandler = null;
          this._finalizeNewOrder(order);
        } else {
          const history = Array.isArray(order.history) ? order.history.slice() : [];
          history.push({
            status: order.status,
            at: now,
            actor: this._view.getUser().name,
            note: `Онлайн-оплата картой ****${digits} подтверждена банком`
          });
          this._orders.editObj(order.id, {
            paymentStatus: 'Оплачено',
            fiscalReceiptNo: `BNK-${order.id}-${digits}`,
            history
          });
          this._view.closeModal();
          this._modalHandler = null;
          this._view.renderAll();
          this._view.showToast(`Оплата заказа ${order.trackNumber} выполнена.`);
        }
      };

      this._view.openModal({
        title: 'Онлайн-оплата банковским переводом',
        bodyNodes: [p1, p2, field],
        actions: [confirmBtn, failBtn, cancelBtn]
      });
    }

    _openCourierPaymentModal(order) {
      const p = document.createElement('p');
      p.textContent = `Приём оплаты по заказу ${order.trackNumber} на сумму ${this._view._money(order.cost)} (${order.paymentMethod}).`;
      const field = document.createElement('div');
      field.className = 'field';
      const label = document.createElement('label');
      label.setAttribute('for', 'modal-pay-channel');
      label.textContent = 'Способ расчёта при вручении';
      const select = document.createElement('select');
      select.id = 'modal-pay-channel';
      ['Картой через переносную кассу (mPOS)', 'Наличными курьеру'].forEach(txt => {
        const opt = document.createElement('option');
        opt.value = txt;
        opt.textContent = txt;
        select.append(opt);
      });
      if (order.paymentMethod === 'Наличными при передаче') {
        select.value = 'Наличными курьеру';
      }
      field.append(label, select);

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'btn btn-primary';
      submitBtn.textContent = 'Пробить фискальный чек';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.dataset.modalClose = '1';
      cancelBtn.textContent = 'Отмена';

      this._modalHandler = () => {
        const now = new Date();
        const channel = select.value;
        const receiptNo = `mPOS-${now.getFullYear()}-${String(order.id).padStart(4, '0')}`;
        const history = Array.isArray(order.history) ? order.history.slice() : [];
        history.push({
          status: order.status,
          at: now,
          actor: this._view.getUser().name,
          note: `Принята оплата (${channel}), фискальный чек ${receiptNo}`
        });
        this._orders.editObj(order.id, {
          paymentStatus: 'Оплачено',
          fiscalReceiptNo: receiptNo,
          history
        });
        this._view.closeModal();
        this._modalHandler = null;
        this._view.renderAll();
        this._view.showToast(`Оплата принята, чек ${receiptNo}.`);
      };

      this._view.openModal({
        title: 'Переносная касса курьера',
        bodyNodes: [p, field],
        actions: [submitBtn, cancelBtn]
      });
    }

    _openCourierDeliverModal(order) {
      const p = document.createElement('p');
      p.textContent = `Подтвердите вручение отправления ${order.trackNumber} получателю ${order.recipientName}.`;

      const nodes = [p];
      const callLabel = document.createElement('label');
      callLabel.className = 'radio';
      const callCheck = document.createElement('input');
      callCheck.type = 'checkbox';
      callCheck.checked = Boolean(order.courierCalled);
      callLabel.append(callCheck, ' Предварительный звонок клиенту выполнен');
      nodes.push(callLabel);

      let payCheck = null;
      if (order.paymentStatus !== 'Оплачено') {
        const warn = document.createElement('p');
        warn.className = 'note';
        warn.textContent = `Заказ ещё не оплачен (${this._view._money(order.cost)}). Отметьте приём оплаты при вручении:`;
        const label = document.createElement('label');
        label.className = 'radio';
        payCheck = document.createElement('input');
        payCheck.type = 'checkbox';
        payCheck.checked = true;
        label.append(payCheck, ` Оплата (${this._view._money(order.cost)}) получена при вручении`);
        nodes.push(warn, label);
      }

      const field = document.createElement('div');
      field.className = 'field';
      const label = document.createElement('label');
      label.setAttribute('for', 'modal-delivery-code');
      label.textContent = 'Код из SMS / документ получателя и комментарий';
      const input = document.createElement('input');
      input.id = 'modal-delivery-code';
      input.type = 'text';
      input.placeholder = 'Например: Паспорт проверен, код 4812';
      field.append(label, input);
      nodes.push(field);

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'btn btn-primary';
      submitBtn.textContent = 'Отметить доставку';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.dataset.modalClose = '1';
      cancelBtn.textContent = 'Отмена';

      this._modalHandler = () => {
        if (!callCheck.checked) {
          this._view.showFormError('modal-error', 'Подтвердите выполнение предварительного звонка клиенту.');
          return;
        }
        if (payCheck && !payCheck.checked) {
          this._view.showFormError('modal-error', 'Без оплаты выдача неоплаченного заказа невозможна.');
          return;
        }
        const now = new Date();
        const user = this._view.getUser();
        const details = input.value.trim() || 'Подтверждена подпись получателя';
        const history = Array.isArray(order.history) ? order.history.slice() : [];
        const patch = {
          status: 'Доставлено',
          courierCalled: true,
          deliveredAt: now,
          archivedAt: now
        };
        let note = `Вручено адресату (${details})`;
        if (payCheck && payCheck.checked) {
          patch.paymentStatus = 'Оплачено';
          patch.fiscalReceiptNo = order.fiscalReceiptNo || `mPOS-${now.getFullYear()}-${String(order.id).padStart(4, '0')}`;
          note += `, оплата фискализирована (${patch.fiscalReceiptNo})`;
        }
        history.push({ status: 'Доставлено', at: now, actor: user.name, note });
        patch.history = history;

        this._orders.editObj(order.id, patch);
        this._view.closeModal();
        this._modalHandler = null;
        this._view.renderAll();
        this._view.showToast(`Отправление ${order.trackNumber} отмечено как доставленное.`);
      };

      this._view.openModal({
        title: 'Завершение курьерской доставки',
        bodyNodes: nodes,
        actions: [submitBtn, cancelBtn]
      });
    }

    _openReturnReasonModal(order, actorRoleLabel) {
      const p = document.createElement('p');
      p.textContent = `Укажите причину возврата отправления ${order.trackNumber} отправителю:`;
      const field = document.createElement('div');
      field.className = 'field';
      const label = document.createElement('label');
      label.setAttribute('for', 'modal-return-reason');
      label.textContent = 'Причина возврата';
      const input = document.createElement('input');
      input.id = 'modal-return-reason';
      input.type = 'text';
      input.value = actorRoleLabel === 'Курьер'
        ? 'Отказ адресата от получения'
        : 'Истёк 30-дневный срок хранения в ОПС';
      field.append(label, input);

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'btn btn-danger';
      submitBtn.textContent = 'Оформить возврат';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.dataset.modalClose = '1';
      cancelBtn.textContent = 'Отмена';

      this._modalHandler = () => {
        const reason = input.value.trim();
        if (!reason) {
          this._view.showFormError('modal-error', 'Укажите причину возврата.');
          return;
        }
        const now = new Date();
        const history = Array.isArray(order.history) ? order.history.slice() : [];
        history.push({
          status: 'Возврат отправителю',
          at: now,
          actor: this._view.getUser().name,
          note: reason
        });
        this._orders.editObj(order.id, {
          status: 'Возврат отправителю',
          courierComment: reason,
          archivedAt: now,
          history
        });
        this._view.closeModal();
        this._modalHandler = null;
        this._view.renderAll();
        this._view.showToast(`Оформлен возврат по ${order.trackNumber}.`);
      };

      this._view.openModal({
        title: 'Оформление возврата',
        bodyNodes: [p, field],
        actions: [submitBtn, cancelBtn]
      });
    }

    _openReceiptModal(orderId) {
      const order = this._orders.getObj(orderId);
      if (!order) return;

      const box = document.createElement('div');
      box.className = 'receipt-box';
      const info = document.createElement('div');
      const lines = [
        `Трек-номер: ${order.trackNumber}`,
        `Тип и вес: ${order.type}, ${order.weight} кг`,
        `Отправитель: ${order.senderName}`,
        `Получатель: ${order.recipientName}`,
        `Адрес: ${order.recipientAddress}, ${order.recipientIndex}`,
        `Доставка: ${order.deliveryMethod}`,
        `Оплата: ${order.paymentMethod} (${order.paymentStatus || 'Не оплачено'})`,
        `Стоимость: ${this._view._money(order.cost)}`
      ];
      lines.forEach(text => {
        const p = document.createElement('p');
        p.className = 'small';
        p.textContent = text;
        info.append(p);
      });

      const qrWrap = document.createElement('div');
      qrWrap.className = 'receipt-qr';
      qrWrap.append(this._view.createQrSvg(order.trackNumber || order.id));
      box.append(info, qrWrap);

      const printBtn = document.createElement('button');
      printBtn.type = 'button';
      printBtn.className = 'btn btn-primary';
      printBtn.textContent = 'Печать';
      printBtn.addEventListener('click', () => window.print());

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-secondary';
      closeBtn.dataset.modalClose = '1';
      closeBtn.textContent = 'Закрыть';

      this._modalHandler = null;
      this._view.openModal({
        title: `Электронная квитанция ${order.trackNumber}`,
        bodyNodes: [box],
        actions: [printBtn, closeBtn]
      });
    }

    _onUserFormSubmit(event) {
      event.preventDefault();
      this._view.clearFormError('user-form-error');
      const current = this._view.getUser();
      if (!current || current.role !== 'Руководитель') return;

      const name = document.getElementById('user-name').value.trim();
      const email = document.getElementById('user-email').value.trim();
      const phone = document.getElementById('user-phone').value.trim();
      const role = document.getElementById('user-role').value;
      const password = document.getElementById('user-password').value;
      const status = document.getElementById('user-status').value;

      const editId = this._view.getEditUserId();
      if (editId) {
        if (password && password.length < 8) {
          this._view.showFormError('user-form-error', 'Новый пароль должен содержать минимум 8 символов.');
          return;
        }
        const res = this._users.editUser(editId, {
          name,
          email,
          phone,
          role,
          password: password || undefined,
          status
        });
        if (!res.ok) {
          this._view.showFormError('user-form-error', res.error);
          return;
        }
        if (current.id === editId) {
          this._view.setUser(res.user);
          this._view.renderUser();
        }
        document.getElementById('user-form').reset();
        this._view.resetUserForm();
        this._view.renderUsers();
        this._view.showToast(`Учётная запись ${res.user.name} обновлена.`);
      } else {
        const res = this._users.addUser({ name, email, phone, role, password, status });
        if (!res.ok) {
          this._view.showFormError('user-form-error', res.error);
          return;
        }
        document.getElementById('user-form').reset();
        this._view.resetUserForm();
        this._view.renderUsers();
        this._view.showToast(`Пользователь ${res.user.name} (${res.user.role}) добавлен.`);
      }
    }

    _onUserTableClick(event) {
      const btn = event.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      const current = this._view.getUser();
      if (!current || current.role !== 'Руководитель') return;

      if (action === 'user-edit') {
        this._view.populateUserForm(id);
        document.getElementById('user-name').focus();
      } else if (action === 'user-toggle') {
        if (id === current.id) {
          this._view.showToast('Нельзя заблокировать собственную учётную запись.', 'error');
          return;
        }
        this._users.toggleStatus(id);
        this._view.renderUsers();
        this._view.showToast('Статус пользователя изменён.');
      } else if (action === 'user-remove') {
        if (id === current.id) {
          this._view.showToast('Нельзя удалить собственную учётную запись.', 'error');
          return;
        }
        this._deleteReturnScreen = 'admin';
        if (this._view.prepareDeleteUser(id)) {
          location.hash = '#delete';
        }
      }
    }

    _exportAnalyticsPdf() {
      this._view.showToast('Подготовка печатной формы отчёта (PDF)...');
      setTimeout(() => window.print(), 150);
    }

    _exportAnalyticsCsv() {
      const cfg = this._view.getAnalyticsConfig();
      const stats = this._orders.getAnalytics(cfg);
      const rows = [
        ['Показатель', 'Значение'],
        ['Период с', cfg.dateFrom || '—'],
        ['Период по', cfg.dateTo || '—'],
        ['Филиал', cfg.branch || 'Вся организация'],
        ['Пришло корреспонденции', stats.arrived],
        ['Отправлено корреспонденции', stats.sent],
        ['Возвращено отправителям', stats.returned],
        ['Невостребовано', stats.unclaimed],
        ['Суммарная стоимость (BYN)', stats.totalCost.toFixed(2)],
        [],
        ['Трек-номер', 'Дата', 'Тип', 'Статус', 'Филиал', 'Получатель', 'Стоимость (BYN)']
      ];
      stats.items.forEach(item => {
        rows.push([
          item.trackNumber || item.id,
          this._view._formatDate(item.createdAt),
          item.type || '',
          item.status || '',
          item.branch || '',
          item.recipientName || '',
          Number.isFinite(item.cost) ? item.cost.toFixed(2) : '0.00'
        ]);
      });

      const csv = '\uFEFF' + rows
        .map(cols => cols.map(val => `"${String(val).replace(/"/g, '""')}"`).join(';'))
        .join('\r\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ais-pochta-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.append(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      this._view.showToast('Отчёт выгружен в CSV (Excel).');
    }

    _purgeExpiredOrders() {
      const removed = this._orders.purgeExpired(10);
      this._view.renderAll();
      if (removed > 0) {
        this._view.showToast(`Утилизировано устаревших заказов (>10 лет): ${removed}.`);
      } else {
        this._view.showToast('Устаревших заказов для удаления не найдено.');
      }
    }

    _validateOrderInput(data) {
      if (!Number.isFinite(data.weight) || data.weight <= 0) {
        return 'Вес отправления должен быть больше 0 кг.';
      }
      if (!data.dimensions) {
        return 'Укажите габариты отправления.';
      }
      if (!Number.isFinite(data.declaredValue) || data.declaredValue < 0) {
        return 'Объявленная ценность не может быть отрицательной.';
      }
      if (!data.description || data.description.length >= 200) {
        return 'Заполните описание отправления (до 199 символов).';
      }
      if (!data.senderName || !data.senderAddress || !data.recipientName || !data.recipientAddress) {
        return 'Заполните ФИО и адреса отправителя и получателя.';
      }
      if (!/^2\d{5}$/.test(data.senderIndex) || !/^2\d{5}$/.test(data.recipientIndex)) {
        return 'Почтовый индекс должен содержать 6 цифр и начинаться с «2» (формат РБ, например 220000).';
      }
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(data.senderEmail) || !emailRe.test(data.recipientEmail)) {
        return 'Укажите корректный e-mail отправителя и получателя.';
      }
      if (String(data.senderPhone).replace(/\D/g, '').length < 7 || String(data.recipientPhone).replace(/\D/g, '').length < 7) {
        return 'Укажите корректные контактные телефоны отправителя и получателя.';
      }
      if (
        data.paymentMethod === 'Картой через кассу курьера' &&
        data.handoverMethod !== 'Вызвать курьера' &&
        data.deliveryMethod !== 'Курьером до двери'
      ) {
        return 'Оплата картой через кассу курьера доступна только при вызове курьера или курьерской доставке.';
      }
      return null;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const orderModel = new window.ObjCollection([], undefined);
    const userModel = new window.UserCollection(undefined, undefined);
    const view = new window.View(orderModel, userModel);
    const controller = new Controller(orderModel, userModel, view);
    controller.init();
  });
})();
