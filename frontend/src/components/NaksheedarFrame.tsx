import React from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import Svg, { Defs, Pattern, Rect, Path, G, Circle } from 'react-native-svg';

interface NaksheedarFrameProps {
  imageUri: string | null;
  size?: number;
  borderWidth?: number;
}

export default function NaksheedarFrame({ imageUri, size = 120, borderWidth = 8 }: NaksheedarFrameProps) {
  const innerSize = size - borderWidth * 2;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Ornate Border SVG */}
      <Svg width={size} height={size} style={styles.borderSvg}>
        <Defs>
          <Pattern id="ornatePattern" patternUnits="userSpaceOnUse" width="20" height="20">
            <Circle cx="10" cy="10" r="2" fill="#C9A227" />
            <Path d="M0,10 Q5,5 10,10 Q15,5 20,10" stroke="#C9A227" strokeWidth="1" fill="none" />
            <Path d="M10,0 Q5,5 10,10 Q5,15 10,20" stroke="#C9A227" strokeWidth="1" fill="none" />
          </Pattern>
        </Defs>
        
        {/* Outer gold border */}
        <Rect
          x="0"
          y="0"
          width={size}
          height={size}
          rx="12"
          fill="#8B4513"
        />
        
        {/* Inner decorative border */}
        <Rect
          x="3"
          y="3"
          width={size - 6}
          height={size - 6}
          rx="10"
          fill="#C9A227"
        />
        
        {/* Pattern layer */}
        <Rect
          x="5"
          y="5"
          width={size - 10}
          height={size - 10}
          rx="8"
          fill="url(#ornatePattern)"
          opacity="0.3"
        />
        
        {/* Inner gold line */}
        <Rect
          x={borderWidth - 2}
          y={borderWidth - 2}
          width={innerSize + 4}
          height={innerSize + 4}
          rx="6"
          stroke="#DAA520"
          strokeWidth="2"
          fill="none"
        />
        
        {/* Corner decorations */}
        <G>
          {/* Top Left */}
          <Circle cx="12" cy="12" r="4" fill="#DAA520" />
          <Circle cx="12" cy="12" r="2" fill="#8B4513" />
          
          {/* Top Right */}
          <Circle cx={size - 12} cy="12" r="4" fill="#DAA520" />
          <Circle cx={size - 12} cy="12" r="2" fill="#8B4513" />
          
          {/* Bottom Left */}
          <Circle cx="12" cy={size - 12} r="4" fill="#DAA520" />
          <Circle cx="12" cy={size - 12} r="2" fill="#8B4513" />
          
          {/* Bottom Right */}
          <Circle cx={size - 12} cy={size - 12} r="4" fill="#DAA520" />
          <Circle cx={size - 12} cy={size - 12} r="2" fill="#8B4513" />
        </G>
      </Svg>
      
      {/* Image */}
      <View style={[styles.imageContainer, { 
        width: innerSize, 
        height: innerSize,
        top: borderWidth,
        left: borderWidth,
        borderRadius: 6,
      }]}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <View style={styles.placeholderIcon} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  borderSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  imageContainer: {
    position: 'absolute',
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ccc',
  },
});
