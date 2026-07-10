document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const uploadForm = document.getElementById('upload-form');
    const fileInput = document.getElementById('file-input');
    const btnPrincipal = document.querySelector('.btn-principal');
    const inputFullName = document.getElementById('input-profile-fullname');
    const txtProfileHeaderName = document.getElementById('txt-profile-header-name');
    const dashboardWelcomeTitle = document.getElementById('dashboard-welcome-title');
    
    const sidebarMenu = document.getElementById('sidebar-menu');
    const btnsOpenMenu = document.querySelectorAll('.btn-open-menu');
    const btnCloseMenu = document.getElementById('btn-close-menu');
    
    const screenLogin = document.getElementById('screen-login');
    const screenDashboard = document.getElementById('screen-dashboard');
    const screenPerfil = document.getElementById('screen-perfil');
    const screenCarga = document.getElementById('screen-carga');
    const screenTransicion = document.getElementById('screen-transicion');
    const screenResultados = document.getElementById('screen-resultados');
    
    const sections = [screenLogin, screenDashboard, screenPerfil, screenCarga, screenTransicion, screenResultados];
    
    function switchScreen(targetScreen) {
        sections.forEach(s => s.classList.remove('active'));
        targetScreen.classList.add('active');
        sidebarMenu.classList.remove('open');
    }

    if (inputFullName && txtProfileHeaderName && dashboardWelcomeTitle) {
        inputFullName.addEventListener('input', () => {
            const dynamicName = inputFullName.value.trim().split(' ')[0] || 'Usuario';
            txtProfileHeaderName.textContent = dynamicName;
            dashboardWelcomeTitle.textContent = `¡Bienvenido, ${dynamicName}!`;
        });
    }

    if (btnsOpenMenu) {
        btnsOpenMenu.forEach(btn => {
            btn.addEventListener('click', () => sidebarMenu.classList.add('open'));
        });
    }

    if (btnCloseMenu) {
        btnCloseMenu.addEventListener('click', () => sidebarMenu.classList.remove('open'));
    }

    document.getElementById('link-inicio')?.addEventListener('click', () => switchScreen(screenDashboard));
    document.getElementById('link-analizar')?.addEventListener('click', () => switchScreen(screenCarga));
    document.getElementById('link-perfil')?.addEventListener('click', () => switchScreen(screenPerfil));
    document.getElementById('btn-trigger-upload')?.addEventListener('click', () => switchScreen(screenCarga));
    document.querySelectorAll('.go-to-profile-avatar').forEach(el => el.addEventListener('click', () => switchScreen(screenPerfil)));
    document.querySelectorAll('.go-to-dashboard-home').forEach(el => el.addEventListener('click', () => switchScreen(screenDashboard)));
    document.getElementById('btn-regresar-dashboard')?.addEventListener('click', () => switchScreen(screenDashboard));
    
    document.getElementById('link-logout')?.addEventListener('click', () => {
        switchScreen(screenLogin);
        uploadForm?.reset();
        if (btnPrincipal) btnPrincipal.style.backgroundColor = '#9cb1a2';
    });

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            switchScreen(screenDashboard);
        });
    }

    if (fileInput && btnPrincipal) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                btnPrincipal.style.backgroundColor = '#064e3b';
                btnPrincipal.style.opacity = '1';
            }
        });
    }

    if (uploadForm) {
        uploadForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!fileInput.files[0]) {
                alert('Por favor, seleccione una imagen primero.');
                return;
            }

            switchScreen(screenTransicion);

            const formData = new FormData();
            formData.append('file', fileInput.files[0]);

            try {
                // Estructuras Dinamicas Pilas y Colas
                const response = await fetch('/analizar', {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) {
                    throw new Error('Error en la respuesta del servidor');
                }

                // Registro lectura de estructura de datos
                const data = await response.json();

                setTimeout(() => {
                    // Operaciones con Registros lectura de campos
                    const txtDiagnostico = document.getElementById('txt-diagnostico');
                    const txtConfianza = document.getElementById('txt-confianza');
                    const txtResolucion = document.getElementById('txt-resolucion');
                    const txtModelo = document.getElementById('txt-modelo');
                    const listaMIP = document.getElementById('lista-mip');
                    const cardResultado = document.getElementById('card-resultado');

                    txtDiagnostico.textContent = data.diagnostico;
                    txtConfianza.textContent = `${data.confianza}%`;
                    txtResolucion.textContent = data.resolucion;
                    txtModelo.textContent = data.modelo;

                    listaMIP.innerHTML = '';
                    
                    // Listas enlazadas simples algoritmos de recorrido secuencial
                    data.recomendaciones.forEach(item => {
                        const li = document.createElement('li');
                        li.textContent = item;
                        listaMIP.appendChild(li);
                    });

                    cardResultado.className = 'status-banner';

                    if (data.diagnostico.includes('Barrenador')) {
                        cardResultado.classList.add('banner-barrenador');
                    } else if (data.diagnostico.includes('Pudrición')) {
                        cardResultado.classList.add('banner-pudricion');
                    } else {
                        cardResultado.classList.add('banner-saludable');
                    }

                    let alertasCount = 0;
                    let sanosCount = 0;
                    let criticosCount = 0;

                    const historialListContainer = document.getElementById('historial-list-container');
                    historialListContainer.innerHTML = '';
                    
                    // Listas enlazadas simples algoritmos de recorrido secuencial
                    data.historial_completo.forEach(reg => {
                        if (reg.diagnostico.includes('Barrenador')) {
                            alertasCount++;
                            criticosCount++;
                        } else if (reg.diagnostico.includes('Pudrición')) {
                            alertasCount++;
                        } else {
                            sanosCount++;
                        }

                        const itemHistorial = document.createElement('div');
                        itemHistorial.className = 'historial-item-row';
                        itemHistorial.innerHTML = `
                            <div class="historial-item-info">
                                <strong>${reg.diagnostico.split(' - ')[0]}</strong>
                                <span>${reg.archivo} • ${reg.dimensiones}</span>
                            </div>
                            <div class="historial-item-badge">${reg.confianza}%</div>
                        `;
                        historialListContainer.appendChild(itemHistorial);
                    });

                    document.getElementById('stat-total').textContent = data.historial_completo.length;
                    document.getElementById('stat-alertas').textContent = alertasCount;
                    document.getElementById('stat-sanos').textContent = sanosCount;
                    document.getElementById('stat-criticos').textContent = criticosCount;
                    document.getElementById('historial-badge').textContent = `${data.historial_completo.length} registros`;

                    document.getElementById('historial-empty').style.display = 'none';
                    historialListContainer.style.display = 'block';

                    switchScreen(screenResultados);

                    uploadForm.reset();
                    btnPrincipal.style.backgroundColor = '#9cb1a2';

                }, 2500);

            } catch (error) {
                console.error('Error:', error);
                alert('Hubo un fallo al conectar con el servidor de Flask.');
                switchScreen(screenDashboard);
            }
        });
    }
});