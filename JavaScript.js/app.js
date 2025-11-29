// ==========================================================
// 1. GESTIÓN DE AUTENTICACIÓN (SIMULACIÓN CON localStorage)
// ==========================================================

const Auth = {
    // Almacena el usuario simulado, con el rol "admin" necesario para la prueba
    // Esto simula la tabla 'users' y la autenticación del backend
    ADMIN_USER: { email: 'admin@gym.com', role: 'admin', isLoggedIn: true },
    REGULAR_USER: { email: 'usuario@gym.com', role: 'user', isLoggedIn: true },

    getLoggedUser() {
        const user = localStorage.getItem('fitgymUser');
        return user ? JSON.parse(user) : null;
    },

    login(email) {
        let user;
        if (email === 'admin@gym.com') {
            user = Auth.ADMIN_USER;
        } else if (email === 'usuario@gym.com') {
            user = Auth.REGULAR_USER;
        } else {
            alert('Usuario no encontrado. Usa admin@gym.com o usuario@gym.com');
            return false;
        }
        
        localStorage.setItem('fitgymUser', JSON.stringify(user));
        return true;
    },

    logout() {
        localStorage.removeItem('fitgymUser');
    },

    isAdmin() {
        const user = Auth.getLoggedUser();
        return user && user.role === 'admin';
    }
};

// ==========================================================
// 2. DATOS SIMULADOS (Reemplaza la Base de Datos)
// ==========================================================
const Classes = [
    { id: 1, name: 'Yoga Flow', instructor: 'Ana G.', date: '2025-12-10', time: '09:00', capacity: 20 },
    { id: 2, name: 'Spinning', instructor: 'Carlos R.', date: '2025-12-10', time: '18:00', capacity: 15 },
    { id: 3, name: 'CrossFit WOD', instructor: 'Miguel T.', date: '2025-12-11', time: '07:00', capacity: 12 }
];

// ==========================================================
// 3. VISTAS Y MANEJO DE DOM
// ==========================================================
const AppContainer = document.getElementById('app-container');

const Views = {
    login() {
        return `
            <h2>Iniciar Sesión</h2>
            <form id="login-form">
                <div class="form-group">
                    <label for="email">Email de Prueba (admin@gym.com o usuario@gym.com):</label>
                    <input type="email" id="email" required value="admin@gym.com">
                </div>
                <div class="form-group">
                    <label for="password">Contraseña (admin123 o user123):</label>
                    <input type="password" id="password" required value="admin123">
                </div>
                <button type="submit" class="btn-primary">Ingresar</button>
            </form>
        `;
    },

    dashboard() {
        const user = Auth.getLoggedUser();
        if (!user) return Views.unauthorized();
        
        const welcome = `<h2>Bienvenido, ${user.role === 'admin' ? 'Administrador' : 'Usuario'}</h2>`;
        
        const classesList = Classes.map(c => `
            <div class="class-card">
                <h4>${c.name}</h4>
                <p>Instructor: ${c.instructor} | Fecha: ${c.date} | Hora: ${c.time}</p>
                <button class="btn-primary" onclick="alert('Clase reservada: ${c.name}')">Reservar</button>
            </div>
        `).join('');

        return `${welcome}<h3>Clases Disponibles:</h3>${classesList}`;
    },

    admin() {
        if (!Auth.isAdmin()) return Views.unauthorized();

        const classRows = Classes.map(c => `
            <tr>
                <td>${c.name}</td>
                <td>${c.instructor}</td>
                <td>${c.capacity}</td>
                <td><button onclick="alert('Editando ${c.name}')">Editar</button></td>
            </tr>
        `).join('');

        return `
            <h2>Panel de Administración (CRUD de Clases)</h2>
            <table>
                <thead>
                    <tr><th>Clase</th><th>Instructor</th><th>Capacidad</th><th>Acciones</th></tr>
                </thead>
                <tbody>
                    ${classRows}
                </tbody>
            </table>
            <button class="btn-primary" onclick="alert('Creando nueva clase...')">Crear Clase</button>
        `;
    },

    unauthorized() {
        return '<h2>Acceso Denegado</h2><p>Necesitas iniciar sesión como administrador para ver esta página.</p>';
    }
};

// ==========================================================
// 4. ENRUTAMIENTO (Simulación de React Router)
// ==========================================================

const router = {
    // Función principal para cargar la vista basada en el hash
    loadView() {
        const hash = window.location.hash.substring(1) || 'dashboard';
        
        // Renderiza la vista o la de login si no está autorizado
        let html;
        if (hash === 'login') {
            html = Views.login();
        } else if (hash === 'admin') {
            html = Views.admin();
        } else {
            html = Views.dashboard(); // Por defecto, va a dashboard
        }
        
        AppContainer.innerHTML = html;
        router.updateNav();
        router.attachListeners(hash);
    },

    navigate(newHash) {
        window.location.hash = newHash;
    },

    updateNav() {
        const logged = Auth.getLoggedUser();
        
        document.getElementById('nav-login').style.display = logged ? 'none' : 'block';
        document.getElementById('nav-logout').style.display = logged ? 'block' : 'none';
        document.getElementById('nav-admin').style.display = Auth.isAdmin() ? 'block' : 'none';
    },
    
    attachListeners(currentHash) {
        if (currentHash === 'login') {
            const form = document.getElementById('login-form');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const email = document.getElementById('email').value;
                    if (Auth.login(email)) {
                        router.navigate('#dashboard');
                    }
                });
            }
        }
        
        document.getElementById('nav-logout').onclick = () => {
            Auth.logout();
            router.loadView();
        };
    }
};

// Eventos de la ventana
window.addEventListener('hashchange', router.loadView);
window.addEventListener('load', router.loadView);