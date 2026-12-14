import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useSession } from "../src/session";

export default function Register() {
  const { register } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Membership</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} />
      <TextInput autoCapitalize="none" placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput secureTextEntry placeholder="Password, at least 10 characters" value={password} onChangeText={setPassword} style={styles.input} />
      <Pressable onPress={() => void register(name, email, password).then(() => router.replace("/onboarding")).catch((reason: Error) => setError(reason.message))}>
        <Text style={styles.button}>Create the account</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f3eee6", justifyContent: "center", padding: 28 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36, marginBottom: 16 },
  input: { borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)", paddingVertical: 12, marginBottom: 8 },
  button: { color: "#6e2433", marginTop: 18, borderBottomWidth: 1, borderBottomColor: "#b8956c", alignSelf: "flex-start" },
  error: { color: "#6e2433", marginBottom: 8 },
});
