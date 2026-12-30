import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
  isUrdu?: boolean;
};

export default function BackButton({ isUrdu = false }: Props) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.back()}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={isUrdu ? "واپس جائیں" : "Go back"}
    >
      <Text style={styles.arrow}>{isUrdu ? "→" : "←"}</Text>
      <Text style={styles.label}>{isUrdu ? "واپس" : "Back"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    top: 15,
    left: 22,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F2EC",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
  },
  arrow: {
    fontSize: 22,
    color: "#286653",
    marginRight: 7,
  },
  label: {
    fontSize: 15,
    color: "#286653",
    fontWeight: "600",
  },
});
