function generateId(length = 8) {
    return Math.floor(Math.random() * Math.pow(10, length));
}

module.exports = {
    generateId
};