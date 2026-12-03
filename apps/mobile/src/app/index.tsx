import { StyleSheet, Text, View } from 'react-native';

const TITLE = 'Roamind';

export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <Text>{TITLE}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
