import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { fontWeights, typography } from "@/constants/typography";
import { userService } from "@/services/user.service";
import type { UserProfile } from "@/types/user";
import { getInitials } from "@/utils/format";

// Home and Profile share one private download for each profile snapshot.
const photos = new WeakMap<UserProfile, Promise<string>>();

export function ProfileAvatar({ profile, large = false }: { profile: UserProfile | null; large?: boolean }) {
  const [photo, setPhoto] = useState<{ profile: UserProfile; uri: string }>();
  useEffect(() => {
    if (!profile?.photoUrl) return;
    let active = true;
    const pending = photos.get(profile) ?? userService.getPhoto();
    photos.set(profile, pending);
    pending.then(uri => {
      if (active) setPhoto({ profile, uri });
    }).catch(() => photos.delete(profile));
    return () => { active = false; };
  }, [profile]);

  return (
    <View style={[styles.avatar, large && styles.large]}>
      {photo && photo.profile === profile && profile.photoUrl ? (
        <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <Text style={[styles.initials, large && styles.largeInitials]}>{profile ? getInitials(profile.name) : "?"}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 48, height: 48, borderRadius: 24, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: colors.primarySoft },
  large: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.accent },
  initials: { color: colors.primary, fontSize: typography.body, fontWeight: fontWeights.bold },
  largeInitials: { color: colors.white, fontSize: typography.title },
});
