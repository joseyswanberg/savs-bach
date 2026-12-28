# Weekend app

A phone app for a group weekend: the plan by day, outfits and packing.

The trip itself is never in these files. It lives in Firestore, loaded once from a private plan file inside the app. `firestore.rules` is the access control: publish it in the Firebase console after any change.

The Firebase settings in `index.html` are public identifiers, not secrets.
