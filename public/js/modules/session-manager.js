// Session manager module placeholder
class SessionManager {
    constructor() {
        this.storageKey = 'glass_tryon_session';
    }

    savePhoto(photoData) {
        sessionStorage.setItem(this.storageKey, photoData);
    }

    getPhoto() {
        return sessionStorage.getItem(this.storageKey);
    }
}