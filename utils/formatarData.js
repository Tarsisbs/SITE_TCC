module.exports = function formatarData(data) {
    const dataObj = new Date(data);

    const dia = String(dataObj.getUTCDate()).padStart(2, "0");
    const mes = String(dataObj.getUTCMonth() + 1).padStart(2, "0");
    const ano = dataObj.getUTCFullYear();

    return `${dia}/${mes}/${ano}`;
};
