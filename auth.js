// Permisos por rol
const PERMISOS = {
    admin_general: ['catalogo', 'cotizacion', 'inventario', 'ventas', 'alta', 'historial', 'usuarios'],
    ventas: ['catalogo', 'cotizacion', 'inventario_ver', 'ventas'],
    visitante: ['index']
};

function mostrarBloqueo(texto) {
  if (document.getElementById('bloqueoBox')) return;
  let div = document.createElement('div');
  div.id = 'bloqueoBox';
  div.innerHTML = `
    <div style="position:fixed; inset:0; background:rgba(15,23,42,.88); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; font-family:Arial, sans-serif; padding:20px; box-sizing:border-box;">
      <div style="background:white; padding:30px 26px; border-radius:20px; text-align:center; max-width:340px; width:100%; box-shadow:0 25px 50px rgba(0,0,0,.4);">
        <div style="width:64px; height:64px; background:#fef2f2; color:#dc2626; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:30px; margin:0 auto 14px auto;">⛔</div>
        <h3 style="margin:0 0 8px 0; color:#111827; font-size:20px;">Acceso denegado</h3>
        <p style="margin:0 0 20px 0; color:#6b7280; font-size:14px;">${texto}</p>
        <p style="margin:0; color:#9ca3af; font-size:12px;">Te redirigimos al inicio...</p>
      </div>
    </div>`;
  document.body.appendChild(div);
}

function proteger(paginaActual) {
    const rol = localStorage.getItem('rol');
    const usuario = localStorage.getItem('usuario');

    // 1. Si no ha hecho login, lo mandamos al login
    if (!usuario || !rol) {
        if (document.getElementById('loginBox')) {
            document.getElementById('loginBox').style.display = 'flex';
            let sis = document.getElementById('sistema');
            if(sis)sis.style.display = 'none';
            return false;
        }
        location.href = 'login.html';
        return false;
    }

    // 2. Visitante SOLO puede estar en el index
    if (rol === 'visitante' && paginaActual !== 'index') {
        mostrarBloqueo('Como visitante solo puedes ver la página principal');
        setTimeout(() => location.href = 'index.html', 1600);
        return false;
    }

    // 3. Si es ventas y quiere entrar a usuarios, lo sacamos
    if (paginaActual === 'usuarios' && rol !== 'admin_general') {
        mostrarBloqueo('No tienes permiso para entrar aquí');
        setTimeout(() => location.href = 'index.html', 1600);
        return false;
    }
    // 4. si ventas quiere entrar a alta lo sacamos
    if (paginaActual === 'alta' && rol !== 'admin_general') {
        mostrarBloqueo('No tienes permiso para entrar aqui');
        setTimeout(() => location.href = 'index.html', 1600);
        return false;
    }
    if (paginaActual === 'historial' && rol !== 'admin_general') {
        mostrarBloqueo('No tienes permiso para entrar aqui');
        setTimeout(() => location.href = 'index.html', 1600);
        return false;
    }
    return true;
}

function aplicarPermisosInventario() {
    const rol = localStorage.getItem('rol');
    if (rol === 'ventas') {
        // En inventario, quitamos los botones de borrar y editar
        document.querySelectorAll('.btn-borrar, .btn-editar, .btn-agregar').forEach(b => {
            b.style.display = 'none';
        });
        // Y le ponemos un letrero
        const aviso = document.createElement('div');
        aviso.innerHTML = '👁️ Modo solo lectura - Eres usuario de Ventas';
        aviso.style.background = '#fff3cd';
        aviso.style.padding = '10px';
        document.body.prepend(aviso);
    }
}

function salir() {
    localStorage.clear();
    location.href = 'index.html';
}