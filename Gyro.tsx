import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import {
  gyroscope,
  setUpdateIntervalForType,
  SensorTypes,
} from 'react-native-sensors';
import {
  Camera,
  useCameraDevice,
  CameraPermissionStatus,
} from 'react-native-vision-camera';

export default function GyroScreen() {
  const [angleDeg, setAngleDeg] = useState(0);

  // Camera device
  const device = useCameraDevice('back');

  // Permission status state
  const [permissionStatus, setPermissionStatus] =
    useState<CameraPermissionStatus>('not-determined');

  // Check and request permission on mount
  useEffect(() => {
    async function getPermission() {
      const status = Camera.getCameraPermissionStatus();
      if (status !== 'denied' || 'not-determined' || 'restricted') {
        const newStatus = await Camera.requestCameraPermission();
        setPermissionStatus(newStatus);
      } else {
        setPermissionStatus(status);
      }
    }
    getPermission();
  }, []);

  useEffect(() => {
    setUpdateIntervalForType(SensorTypes.gyroscope, 100);

    const subscription = gyroscope.subscribe(
      ({ y }) => {
        const degrees = y * (180 / Math.PI);
        setAngleDeg(degrees);
      },
      err => console.warn('Gyroscope not available', err),
    );

    return () => subscription.unsubscribe();
  }, []);

  // Show 0 if angle close to flat
  const displayValue = Math.abs(angleDeg) < 1 ? 0 : angleDeg.toFixed(1);

  // Handle different permission states

  if (permissionStatus === 'denied') {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionText}>
          Camera permission denied. Please enable it from settings.
        </Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionText}>No camera device found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera style={StyleSheet.absoluteFill} device={device} isActive={true} />

      <View style={styles.overlay}>
        <Text style={styles.valueText}>{displayValue}°</Text>
        <View style={styles.lineContainer}>
          <Animated.View
            style={[
              styles.levelLine,
              {
                transform: [{ rotate: `${-angleDeg}deg` }],
              },
              Math.abs(angleDeg) < 1 && { backgroundColor: 'green' },
            ]}
          />
        </View>
        <Text style={styles.recommendText}>
          {displayValue === 0
            ? 'Recommended: Perfectly Level'
            : 'Tilt to level the camera'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 20,
  },
  permissionText: {
    color: 'white',
    fontSize: 18,
    marginTop: 12,
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  lineContainer: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelLine: {
    width: 180,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'red',
  },
  valueText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  recommendText: {
    marginTop: 8,
    color: '#fff',
    fontSize: 16,
  },
});
