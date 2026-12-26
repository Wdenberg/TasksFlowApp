import { getDocumentAsync } from "expo-document-picker";
import { useState } from "react";
import { Text } from "react-native";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { colors } from "@/constants/colors";
import { t } from "@/i18n";
import { profilePhotoPath, userService } from "@/services/user.service";
import { useUserStore } from "@/stores/user.store";
import type { UserProfile } from "@/types/user";
import { getApiError } from "@/utils/api-error";

export function ProfilePhotoActions({ profile }: { profile: UserProfile }) {
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState("");
  const hasPhoto = Boolean(profile.photoUrl);

  async function changePhoto(remove: boolean) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      if (remove) {
        await userService.deletePhoto();
      } else {
        const result = await getDocumentAsync({ type: ["image/jpeg", "image/png"], base64: false });
        const asset = result.assets?.[0];
        if (!asset) return;
        try {
          if (asset.size !== undefined && asset.size > 15 * 1024 * 1024) {
            setError(t("Choose a JPEG or PNG up to 15 MB."));
            return;
          }
          if (useUserStore.getState().profile?.id !== profile.id) return;
          await userService.savePhoto(asset, hasPhoto);
        } finally {
          if (asset.file && asset.uri.startsWith("blob:")) URL.revokeObjectURL(asset.uri);
        }
      }
      useUserStore.setState(state => state.profile?.id === profile.id
        ? { profile: { ...state.profile, photoUrl: remove ? null : profilePhotoPath } }
        : {});
    } catch (cause) {
      const { statusCode, message } = getApiError(cause);
      if (statusCode === 409 || statusCode === 404) await useUserStore.getState().loadProfile();
      setError(message);
    } finally {
      setBusy(false);
      setConfirmRemove(false);
    }
  }

  return (
    <>
      <SecondaryButton label={hasPhoto ? t("Change photo") : t("Add photo")} loading={busy && !confirmRemove} disabled={busy} onPress={() => void changePhoto(false)} />
      {hasPhoto && <SecondaryButton label={t("Remove photo")} disabled={busy} onPress={() => setConfirmRemove(true)} />}
      {!!error && <Text accessibilityRole="alert" style={{ color: colors.danger }}>{error}</Text>}
      <ConfirmDialog visible={confirmRemove} title={t("Remove photo")} message={t("Remove your profile photo?")}
        confirmLabel={t("Remove photo")} destructive loading={busy} onCancel={() => setConfirmRemove(false)} onConfirm={() => void changePhoto(true)} />
    </>
  );
}
