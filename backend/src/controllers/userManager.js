export function createUserManager(storage, eventBus) {
  return {
    register(username, password) {
      const exists = storage.getUserByUsername(username);
      if (exists) throw new Error("Utilisateur déjà existant");
      const user = storage.createUser(username, password);
      eventBus.publish("user.registered", { username });
      return user;
    },
    authenticate(username, password) {
      const user = storage.getUserByUsername(username);
      if (!user || user.password !== password) return null;
      eventBus.publish("user.authenticated", { username });
      return { id: user.id, username: user.username };
    },
    addFriend(requester, target) {
      const u1 = storage.getUserByUsername(requester);
      const u2 = storage.getUserByUsername(target);
      if (!u1 || !u2) throw new Error("Utilisateur introuvable");
      // Insertion 'pending' unidirectionnelle (u1 -> u2)
      storage.addFriend(u1.id, u2.id);
      // Publier uniquement l'événement; NotificationService créera la notif pour target
      eventBus.publish("friend.requested", { requester, target });
    },
    // Si vous avez une acceptation:
    acceptFriend(userA, userB) {
      const uA = storage.getUserByUsername(userA);
      const uB = storage.getUserByUsername(userB);
      if (!uA || !uB) throw new Error("Utilisateur introuvable");
      storage.acceptFriend(uA.id, uB.id);
      eventBus.publish("friend.accepted", { userA, userB });
    },
    removeFriend(requester, target) {
      const u1 = storage.getUserByUsername(requester);
      const u2 = storage.getUserByUsername(target);
      if (!u1 || !u2) throw new Error("Utilisateur introuvable");
      storage.removeFriend(u1.id, u2.id);
      eventBus.publish("friend.removed", { requester, target });
    },
    getFriends(username) {
      const user = storage.getUserByUsername(username);
      if (!user) throw new Error("Utilisateur introuvable");
      return storage.getFriends(user.id);
    }
  };
}
