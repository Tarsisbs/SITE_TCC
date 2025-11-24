function abrirPopupAlerta(id) {
    const popup = document.getElementById('popupAlerta');
    const btn = document.getElementById('btnConfirmarExclusao');

    btn.href = "/financeiro/excluir/" + id;

    popup.style.display = "flex";
}

function fecharPopup() {
    document.getElementById('popupAlerta').style.display = "none";
}

const params = new URLSearchParams(window.location.search);

if (params.get('deleted') === '1') {
    document.getElementById('popupSucesso').style.display = 'flex';
}

if (params.get('deleted') === '0') {
    document.getElementById('popupErro').style.display = 'flex';
}
