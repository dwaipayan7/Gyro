
import {  StyleSheet, View } from 'react-native';

import GyroScreen from './Gyro';

function App() {


  return (
    <View style={styles.container}>
      <GyroScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
