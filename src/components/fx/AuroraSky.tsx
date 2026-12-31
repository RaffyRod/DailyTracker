import { useEffect, useId, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const testing = process.env.EXPO_PUBLIC_TEST === '1';

function WebAurora() {
  const skyId = `aurora-sky-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const node = document.getElementById(skyId);
    if (!node) return;
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    node.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frameId = 0;
    let t = 0;

    const compact = node.clientWidth < 768;
    const scale = compact ? 1 : 2;
    const starCount = compact ? 18 : 40;
    const step = compact ? 12 : 8;
    let last = 0;

    const paint = (now = 0) => {
      if (!testing && compact && now - last < 32) {
        frameId = requestAnimationFrame(paint);
        return;
      }
      last = now;
      const width = (canvas.width = Math.max(1, node.clientWidth * scale));
      const height = (canvas.height = Math.max(1, node.clientHeight * scale));
      t += 0.008;
      ctx.clearRect(0, 0, width, height);
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#102018');
      sky.addColorStop(0.45, '#071018');
      sky.addColorStop(1, '#05070b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < starCount; i += 1) {
        ctx.fillStyle = `rgba(220,235,255,${0.25 + (i % 5) * 0.08})`;
        ctx.fillRect((i * 97) % width, (i * 53) % (height * 0.45), 2, 2);
      }
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        const y = height * 0.28 + Math.sin(x * 0.01 + t) * 36 + Math.sin(x * 0.02 - t * 1.4) * 18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(width, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      const aurora = ctx.createLinearGradient(0, 0, width, height * 0.4);
      aurora.addColorStop(0, 'rgba(40,255,170,0)');
      aurora.addColorStop(0.4, 'rgba(70,255,180,0.28)');
      aurora.addColorStop(1, 'rgba(120,90,255,0.12)');
      ctx.fillStyle = aurora;
      ctx.fill();
      if (!testing) frameId = requestAnimationFrame(paint);
    };

    paint();
    return () => {
      cancelAnimationFrame(frameId);
      canvas.remove();
    };
  }, [skyId]);

  return <View nativeID={skyId} style={styles.fill} pointerEvents="none" />;
}

function NativeAurora() {
  const [drift] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (testing) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, { toValue: 1, duration: 7000, useNativeDriver: true }),
        Animated.timing(drift, { toValue: 0, duration: 7000, useNativeDriver: true })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [drift]);

  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [-24, 28] });
  const translateY = drift.interpolate({ inputRange: [0, 1], outputRange: [0, 18] });

  return (
    <View style={styles.fill} pointerEvents="none">
      <LinearGradient colors={['#102018', '#071018', '#05070b']} style={styles.fill} />
      {STARS.map((star) => (
        <View key={star.id} style={[styles.star, { top: star.top, left: star.left, opacity: star.opacity }]} />
      ))}
      <Animated.View style={[styles.blob, styles.green, { transform: [{ translateX }, { translateY }] }]} />
      <Animated.View
        style={[
          styles.blob,
          styles.violet,
          { transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [18, -20] }) }] }
        ]}
      />
    </View>
  );
}

const STARS = Array.from({ length: 16 }, (_, index) => ({
  id: `star-${index}`,
  top: `${(index * 17) % 42}%`,
  left: `${(index * 29) % 96}%`,
  opacity: 0.25 + (index % 5) * 0.08
}));

/** Animated aurora sky used behind Halo and Nexus. */
export function AuroraSky() {
  return (
    <View style={styles.fill} pointerEvents="none">
      {Platform.OS === 'web' ? <WebAurora /> : <NativeAurora />}
      <LinearGradient
        colors={['rgba(2,6,8,0.15)', 'rgba(2,4,8,0.72)', '#05070b']}
        locations={[0, 0.58, 1]}
        style={styles.fill}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  star: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#dcebff'
  },
  blob: {
    position: 'absolute',
    width: 260,
    height: 180,
    borderRadius: 130,
    opacity: 0.28
  },
  green: { top: 40, left: 20, backgroundColor: '#46ffb4' },
  violet: { top: 90, right: 10, backgroundColor: '#785aff' }
});
