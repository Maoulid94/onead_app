export function getProfileSource(photo_client?: string) {
  if (photo_client && Object.keys(photo_client).length > 0) {
    return {
      uri: photo_client.startsWith("http")
        ? photo_client
        : `data:image/jpeg;base64,${photo_client}`,
    };
  }

  // fallback image
  return require("../assets/images/Profile.png");
}
