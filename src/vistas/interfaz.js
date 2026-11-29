// Botones, teclado y barra. La vista usa estos componentes; los estilos están en estilos/componentes.js.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Image, Keyboard, Platform, Pressable, Text as Glyph, TextInput, View } from 'react-native'
import { colors, methodSurface, voiceText } from '../estilos/tema'
import { useUiStyles } from '../estilos/componentes'
import { useScreenStyles } from '../estilos/pantallas'
import { canListen, spokenName, startListening } from '../js/escucha'
import { formatMoney, formatPhone } from '../js/logica.mjs'
import { spokenDigits, spokenMoney } from '../js/montos.mjs'
import { speakAloud, stopAloud } from '../js/voz'
import { useApp } from '../js/estado'
import { Text, toneColor, useLook } from './texto'
import { usePhone } from '../js/telefono'

const nativeMotion = Platform.OS !== 'web'

export const SALE_LEAVE_TITLE = '¿Seguro que quieres salir de la venta?'
export const SALE_LEAVE_BODY = 'Vas a salir de la venta y no se registrará. Perderás los montos que ingresaste.'

export function Logo({ size = 72 }) {
  const receipt = size * 0.46
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        backgroundColor: colors.green,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: receipt,
          height: receipt * 0.86,
          backgroundColor: colors.white,
          borderRadius: 6,
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}
      >
        <View
          style={{
            width: size * 0.2,
            height: size * 0.2,
            borderRadius: size,
            backgroundColor: colors.coin,
            marginBottom: -size * 0.06,
          }}
        />
      </View>
    </View>
  )
}

const AVATAR_LOOKS = {
  woman: { hair: '#5C3317', style: 'long', shirt: '#188145', bg: '#E3F6EA', skin: '#F6C99A', earrings: true },
  rosa: { hair: '#D4652F', style: 'bob', shirt: '#C45C7A', bg: '#FDE8EF', skin: '#F8D0B0', earrings: true, clip: '#E23B6A' },
  abuela: { hair: '#F2F2F2', style: 'bun', shirt: '#B15509', bg: '#FFF3D6', skin: '#E8C4A4', glasses: true },
  man: { hair: '#3E2C22', style: 'short', shirt: '#1E4CD5', bg: '#E7EEFF', skin: '#E8B98A' },
  abuelo: { hair: '#EEEEEE', style: 'short', shirt: '#8A4E08', bg: '#FFF3D6', skin: '#D7A87A', glasses: true, mustache: true },
  carlos: { hair: '#1A1A1A', style: 'short', shirt: '#0F4D28', bg: '#E3F6EA', skin: '#8D5524', beard: true },
  lucia: { hair: '#2A160C', style: 'curly', shirt: '#6D27DA', bg: '#F0E8FF', skin: '#C68642', earrings: true },
  carmen: { hair: '#1A1A1A', style: 'ponytail', shirt: '#00A884', bg: '#E5F8F3', skin: '#F3C7A1', earrings: true },
  elena: { hair: '#4A3428', style: 'short', shirt: '#1E4CD5', bg: '#E7EEFF', skin: '#E8B98A', glasses: true, earrings: true },
  miguel: { hair: '#C4A574', style: 'bald', shirt: '#2C2E2D', bg: '#EEEDE8', skin: '#E8C4A4' },
  jose: { hair: '#3B2414', style: 'curly', shirt: '#B15509', bg: '#FFF3D6', skin: '#A86B3C' },
  pedro: { hair: '#1A1A1A', style: 'cap', hat: '#188145', shirt: '#1E4CD5', bg: '#E7EEFF', skin: '#F6C99A' },
}

export const avatarGroups = [
  {
    title: 'Mujeres',
    options: [
      { id: 'woman', label: 'Ana' },
      { id: 'rosa', label: 'Rosa' },
      { id: 'abuela', label: 'Abuela' },
      { id: 'lucia', label: 'Lucía' },
      { id: 'carmen', label: 'Carmen' },
      { id: 'elena', label: 'Elena' },
    ],
  },
  {
    title: 'Hombres',
    options: [
      { id: 'man', label: 'Luis' },
      { id: 'abuelo', label: 'Abuelo' },
      { id: 'carlos', label: 'Carlos' },
      { id: 'miguel', label: 'Miguel' },
      { id: 'jose', label: 'José' },
      { id: 'pedro', label: 'Pedro' },
    ],
  },
]

export function Avatar({ kind = 'woman', name = '', usePhoto = true, size = 48, alive = false }) {
  const { dark } = useLook()
  const blink = useRef(new Animated.Value(1)).current
  const wave = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!alive) {
      blink.setValue(1)
      wave.setValue(0)
      return undefined
    }
    const eyes = Animated.loop(
      Animated.sequence([
        Animated.delay(1600),
        Animated.timing(blink, { toValue: 0.08, duration: 80, useNativeDriver: nativeMotion }),
        Animated.timing(blink, { toValue: 1, duration: 120, useNativeDriver: nativeMotion }),
      ]),
    )
    const hand = Animated.loop(
      Animated.sequence([
        Animated.timing(wave, { toValue: 1, duration: 420, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
        Animated.timing(wave, { toValue: 0, duration: 420, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
      ]),
    )
    eyes.start()
    hand.start()
    return () => {
      eyes.stop()
      hand.stop()
    }
  }, [alive, blink, wave])
  if (!usePhoto) {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: dark ? '#123524' : colors.greenSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: colors.greenInk, fontWeight: '800', fontSize: size * 0.38 }}>
          {(name || '?').trim().slice(0, 1).toUpperCase()}
        </Text>
      </View>
    )
  }

  const look = AVATAR_LOOKS[kind] || AVATAR_LOOKS.woman
  const s = size
  const long = look.style === 'long'
  const bob = look.style === 'bob'
  const bun = look.style === 'bun'
  const curly = look.style === 'curly'
  const pony = look.style === 'ponytail'
  const bald = look.style === 'bald'
  const cap = look.style === 'cap'
  const line = Math.max(2, s * 0.035)
  const waveTurn = wave.interpolate({ inputRange: [0, 1], outputRange: ['-18deg', '28deg'] })
  return (
    <View
      style={{
        width: s,
        height: s,
        borderRadius: s / 2,
        backgroundColor: look.bg,
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          position: 'absolute',
          bottom: -s * 0.02,
          width: s,
          height: s * 0.38,
          backgroundColor: look.shirt,
          borderTopLeftRadius: s * 0.5,
          borderTopRightRadius: s * 0.5,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: s * 0.28,
          width: s * 0.14,
          height: s * 0.12,
          borderRadius: s,
          backgroundColor: look.skin,
        }}
      />
      {!bald && !cap ? (
        <View
          style={{
            position: 'absolute',
            top: bun ? s * 0.18 : curly ? s * 0.04 : s * 0.08,
            width: s * (curly ? 0.86 : long ? 0.78 : bob || pony ? 0.72 : 0.52),
            height: s * (curly ? 0.58 : long ? 0.8 : bob || pony ? 0.62 : 0.32),
            borderRadius: s,
            backgroundColor: look.hair,
          }}
        />
      ) : null}
      {pony ? (
        <View
          style={{
            position: 'absolute',
            top: s * 0.36,
            right: s * 0.08,
            width: s * 0.14,
            height: s * 0.34,
            borderRadius: s,
            backgroundColor: look.hair,
          }}
        />
      ) : null}
      {bald ? (
        <View
          style={{
            position: 'absolute',
            top: s * 0.16,
            width: s * 0.34,
            height: s * 0.08,
            borderBottomLeftRadius: s,
            borderBottomRightRadius: s,
            backgroundColor: look.hair,
          }}
        />
      ) : null}
      {bun ? (
        <View
          style={{
            position: 'absolute',
            top: s * 0.02,
            width: s * 0.28,
            height: s * 0.22,
            borderRadius: s,
            backgroundColor: look.hair,
            borderWidth: line,
            borderColor: '#FFFFFF',
          }}
        />
      ) : null}
      {look.clip ? (
        <View
          style={{
            position: 'absolute',
            top: s * 0.14,
            right: s * 0.2,
            width: s * 0.1,
            height: s * 0.1,
            borderRadius: s,
            backgroundColor: look.clip,
            borderWidth: 1,
            borderColor: '#FFFFFF',
          }}
        />
      ) : null}
      <View
        style={{
          position: 'absolute',
          top: s * 0.22,
          width: s * 0.46,
          height: s * 0.48,
          borderRadius: s,
          backgroundColor: look.skin,
          alignItems: 'center',
        }}
      >
        {!bald && !cap ? (
          <View
            style={{
              position: 'absolute',
              top: -s * 0.02,
              width: s * (look.style === 'short' ? 0.36 : 0.46),
              height: s * (look.style === 'short' ? 0.1 : curly ? 0.12 : 0.16),
              borderBottomLeftRadius: s,
              borderBottomRightRadius: s,
              backgroundColor: look.hair,
            }}
          />
        ) : null}
        <View style={{ flexDirection: 'row', gap: s * 0.1, marginTop: s * 0.16 }}>
          <View style={{ width: s * 0.07, height: s * 0.025, borderRadius: s, backgroundColor: '#5A4034' }} />
          <View style={{ width: s * 0.07, height: s * 0.025, borderRadius: s, backgroundColor: '#5A4034' }} />
        </View>
        <View style={{ flexDirection: 'row', gap: s * 0.08, marginTop: s * 0.02 }}>
          <Animated.View style={{ width: s * 0.07, height: s * 0.075, borderRadius: s, backgroundColor: '#2A211C', alignItems: 'center', transform: [{ scaleY: blink }] }}>
            <View style={{ width: s * 0.025, height: s * 0.025, borderRadius: s, backgroundColor: '#FFFFFF', marginTop: s * 0.012 }} />
          </Animated.View>
          <Animated.View style={{ width: s * 0.07, height: s * 0.075, borderRadius: s, backgroundColor: '#2A211C', alignItems: 'center', transform: [{ scaleY: blink }] }}>
            <View style={{ width: s * 0.025, height: s * 0.025, borderRadius: s, backgroundColor: '#FFFFFF', marginTop: s * 0.012 }} />
          </Animated.View>
        </View>
        <View
          style={{
            marginTop: s * 0.03,
            width: s * 0.16,
            height: s * 0.07,
            borderBottomWidth: line,
            borderBottomColor: '#C45B58',
            borderBottomLeftRadius: s,
            borderBottomRightRadius: s,
          }}
        />
        <View style={{ position: 'absolute', left: s * 0.02, top: s * 0.22, width: s * 0.08, height: s * 0.045, borderRadius: s, backgroundColor: 'rgba(226, 120, 110, 0.45)' }} />
        <View style={{ position: 'absolute', right: s * 0.02, top: s * 0.22, width: s * 0.08, height: s * 0.045, borderRadius: s, backgroundColor: 'rgba(226, 120, 110, 0.45)' }} />
      </View>
      {look.earrings ? (
        <>
          <View style={{ position: 'absolute', left: s * 0.2, top: s * 0.46, width: s * 0.07, height: s * 0.07, borderRadius: s, backgroundColor: '#F0C14A', borderWidth: 1, borderColor: '#FFFFFF' }} />
          <View style={{ position: 'absolute', right: s * 0.2, top: s * 0.46, width: s * 0.07, height: s * 0.07, borderRadius: s, backgroundColor: '#F0C14A', borderWidth: 1, borderColor: '#FFFFFF' }} />
        </>
      ) : null}
      {look.glasses ? (
        <View style={{ position: 'absolute', top: s * 0.36, width: s * 0.5, flexDirection: 'row', justifyContent: 'center', gap: s * 0.01 }}>
          <View style={{ width: s * 0.18, height: s * 0.14, borderRadius: s * 0.2, borderWidth: line, borderColor: '#3A2A22', backgroundColor: 'rgba(255,255,255,0.35)' }} />
          <View style={{ width: s * 0.18, height: s * 0.14, borderRadius: s * 0.2, borderWidth: line, borderColor: '#3A2A22', backgroundColor: 'rgba(255,255,255,0.35)' }} />
        </View>
      ) : null}
      {look.mustache ? (
        <View style={{ position: 'absolute', top: s * 0.5, width: s * 0.2, height: s * 0.045, borderRadius: s, backgroundColor: look.hair }} />
      ) : null}
      {cap ? (
        <>
          <View
            style={{
              position: 'absolute',
              top: s * 0.05,
              width: s * 0.56,
              height: s * 0.22,
              borderTopLeftRadius: s,
              borderTopRightRadius: s,
              backgroundColor: look.hat,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: s * 0.22,
              width: s * 0.74,
              height: s * 0.07,
              borderRadius: s,
              backgroundColor: look.hat,
            }}
          />
        </>
      ) : null}
      {look.beard ? (
        <View
          style={{
            position: 'absolute',
            top: s * 0.52,
            width: s * 0.32,
            height: s * 0.16,
            borderBottomLeftRadius: s,
            borderBottomRightRadius: s,
            backgroundColor: look.hair,
          }}
        />
      ) : null}
      {alive ? (
        <Animated.View
          style={{
            position: 'absolute',
            right: s * 0.08,
            bottom: s * 0.08,
            width: s * 0.16,
            height: s * 0.16,
            borderRadius: s,
            backgroundColor: look.skin,
            borderWidth: 2,
            borderColor: '#FFFFFF',
            transform: [{ rotate: waveTurn }],
          }}
        />
      ) : null}
    </View>
  )
}

function AvatarChoice({ option, selected, onPress }) {
  const styles = useScreenStyles()
  const { narrow } = usePhone()
  const motion = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (!selected) {
      motion.setValue(0)
      return undefined
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(motion, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
        Animated.timing(motion, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [motion, selected])

  const scale = motion.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] })
  const lift = motion.interpolate({ inputRange: [0, 1], outputRange: [0, -4] })

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={selected ? 'Imagen elegida' : 'Elegir esta imagen'}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.avatarCard,
        selected && styles.avatarSelected,
        selected && { borderWidth: 3 },
        pressed && { transform: [{ scale: 0.96 }] },
      ]}
    >
      {selected ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✓</Text>
        </View>
      ) : null}
      <Animated.View style={{ transform: [{ translateY: lift }, { scale }] }}>
        <Avatar kind={option.id} size={narrow ? 58 : 68} alive={selected} />
      </Animated.View>
    </Pressable>
  )
}

export function AvatarPicker({ value, onChange, limitToCurrentGroup = false }) {
  const styles = useScreenStyles()
  const groups = limitToCurrentGroup
    ? avatarGroups.filter((group) => group.options.some((option) => option.id === value))
    : avatarGroups
  return (
    <View style={{ gap: 14 }}>
      {limitToCurrentGroup ? null : (
        <Text style={styles.toggleSub}>Desliza para ver las seis mujeres y los seis hombres.</Text>
      )}
      {groups.map((group) => (
        <View key={group.title} style={{ gap: 8 }}>
          <Text style={styles.toggleTitle}>{group.title}</Text>
          <View style={styles.avatarRow}>
            {group.options.map((option) => (
              <AvatarChoice
                key={option.id}
                option={option}
                selected={value === option.id}
                onPress={() => onChange(option.id)}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  )
}

function useIconInk() {
  const { dark } = useLook()
  return dark ? '#FFFFFF' : '#1B1B1B'
}

function BackIcon() {
  const color = useIconInk()
  return (
    <View style={{ width: 26, height: 26, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 12,
          height: 12,
          marginLeft: 4,
          borderLeftWidth: 3,
          borderBottomWidth: 3,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  )
}

function HelpIcon({ color }) {
  const fallback = useIconInk()
  const ink = color || fallback
  return (
    <View
      style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2.5,
        borderColor: ink,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Glyph style={{ color: ink, fontSize: 15, fontWeight: '800', lineHeight: 17 }}>?</Glyph>
    </View>
  )
}

function AccessIcon() {
  const { contrast } = useLook()
  const ink = contrast ? '#111111' : '#159AAB'
  const stroke = 3
  const limb = (left, top, angle) => ({
    position: 'absolute',
    left,
    top,
    width: stroke,
    height: 15,
    borderRadius: 2,
    backgroundColor: ink,
    transform: [{ rotate: angle }],
  })
  return (
    <View style={{ width: 40, height: 40 }}>
      <View
        style={{
          position: 'absolute',
          left: 15,
          top: 0,
          width: 10,
          height: 10,
          borderRadius: 5,
          borderWidth: stroke,
          borderColor: ink,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 18.5,
          top: 11,
          width: stroke,
          height: 11,
          borderRadius: 2,
          backgroundColor: ink,
        }}
      />
      <View style={limb(11, 2, '-58deg')} />
      <View style={limb(26, 2, '58deg')} />
      <View style={limb(15, 21, '28deg')} />
      <View style={limb(22, 21, '-28deg')} />
    </View>
  )
}

function NavButton({ mark, label, onPress, hint, tone }) {
  const styles = useUiStyles()
  const { contrast } = useLook()
  const help = tone === 'help'
  const access = tone === 'access'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint || label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.navBtn,
        help && {
          backgroundColor: '#FFE7A3',
          borderColor: '#C6A04A',
          borderWidth: 2,
          minWidth: 76,
        },
        access && {
          width: 148,
          minHeight: 74,
          paddingHorizontal: 6,
          borderRadius: 18,
          backgroundColor: '#FFFFFF',
          borderColor: contrast ? '#111111' : '#159AAB',
          borderWidth: 3,
        },
        contrast && { borderColor: '#111111', borderWidth: 2 },
        pressed && styles.pressed,
      ]}
    >
      {mark}
      <Text
        numberOfLines={1}
        style={[
          styles.navLabel,
          help && { color: '#4A3208', fontSize: 13 },
          access && { color: contrast ? '#111111' : '#0C6A76', fontSize: 13 },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

export function MicMark({ size = 28, color = '#FFFFFF' }) {
  const head = size * 0.38
  const stroke = Math.max(2, Math.round(size * 0.08))
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View
        style={{
          position: 'absolute',
          top: size * 0.06,
          width: head,
          height: head * 1.25,
          borderRadius: head,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: size * 0.28,
          width: head * 1.7,
          height: head,
          borderBottomLeftRadius: head,
          borderBottomRightRadius: head,
          borderWidth: stroke,
          borderTopWidth: 0,
          borderColor: color,
        }}
      />
      <View style={{ width: stroke, height: size * 0.16, backgroundColor: color }} />
      <View style={{ width: size * 0.46, height: stroke, borderRadius: stroke, backgroundColor: color, marginBottom: 1 }} />
    </View>
  )
}

function EarMark({ color, size = 16 }) {
  const wave = Math.max(2, Math.round(size * 0.12))
  return (
    <View style={{ width: size, height: size, flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: size * 0.22, height: size * 0.28, backgroundColor: color }} />
      <View
        style={{
          width: 0,
          height: 0,
          marginLeft: -1,
          borderTopWidth: size * 0.26,
          borderBottomWidth: size * 0.26,
          borderLeftWidth: size * 0.24,
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
          borderLeftColor: color,
        }}
      />
      <View
        style={{
          marginLeft: 1,
          width: size * 0.22,
          height: size * 0.46,
          borderWidth: wave,
          borderLeftWidth: 0,
          borderColor: color,
          borderTopRightRadius: size,
          borderBottomRightRadius: size,
        }}
      />
    </View>
  )
}

function VoiceButton({ text }) {
  const styles = useUiStyles()
  const [speaking, setSpeaking] = useState(false)
  const alive = useRef(true)
  const pulse = useRef(new Animated.Value(1)).current

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      stopAloud()
    }
  }, [text])

  useEffect(() => {
    if (speaking) {
      pulse.setValue(1)
      return undefined
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.04, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [pulse, speaking])

  function finish() {
    if (alive.current) setSpeaking(false)
  }

  function toggle() {
    if (speaking) {
      setSpeaking(false)
      stopAloud()
      return
    }
    setSpeaking(true)
    speakAloud(text, { onStart: () => alive.current && setSpeaking(true), onEnd: finish })
  }

  const ink = '#FFFFFF'
  const control = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={speaking ? 'Detener la ayuda hablada' : 'Escuchar la ayuda de esta pantalla'}
      onPress={toggle}
      hitSlop={6}
      style={({ pressed }) => [
        styles.voiceBtn,
        speaking && styles.voiceBtnOn,
        pressed && { backgroundColor: speaking ? '#8E1216' : colors.greenInk, transform: [{ scale: 0.97 }] },
      ]}
    >
      <EarMark color={ink} size={20} />
      <Text style={{ color: ink, fontSize: 15, fontWeight: '800' }}>
        {speaking ? 'Alto' : 'Escuchar'}
      </Text>
    </Pressable>
  )
  return <Animated.View style={{ transform: [{ scale: pulse }] }}>{control}</Animated.View>
}

function MenuMark({ open }) {
  const color = '#111111'
  if (open) {
    return (
      <View style={{ width: 26, height: 26, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 20, height: 3, borderRadius: 2, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
        <View style={{ position: 'absolute', width: 20, height: 3, borderRadius: 2, backgroundColor: color, transform: [{ rotate: '-45deg' }] }} />
      </View>
    )
  }
  return (
    <View style={{ width: 22, height: 17, justifyContent: 'space-between' }}>
      <View style={{ height: 3, borderRadius: 2, backgroundColor: color }} />
      <View style={{ height: 3, borderRadius: 2, backgroundColor: color }} />
      <View style={{ height: 3, borderRadius: 2, backgroundColor: color }} />
    </View>
  )
}

function MarkBox({ children }) {
  return <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
}

function MenuRow({ mark, label, hint, onPress, backgroundColor, borderColor, color }) {
  const styles = useUiStyles()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint || label}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 72,
          borderRadius: 16,
          borderWidth: 3,
          borderColor,
          backgroundColor,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingHorizontal: 14,
        },
        pressed && styles.pressed,
      ]}
    >
      <MarkBox>{mark}</MarkBox>
      <Text style={{ color, fontSize: 20, fontWeight: '800', flex: 1 }}>{label}</Text>
    </Pressable>
  )
}

export function TopBar({ mode = 'back', onBack, helpTopic, voice }) {
  const styles = useUiStyles()
  const { push, route } = useApp()
  const { dark, contrast } = useLook()
  const [open, setOpen] = useState(false)
  const spoken = voice || (helpTopic ? voiceText[helpTopic] : '')
  const showMenu = route?.name === 'account'
  useEffect(() => {
    setOpen(false)
  }, [helpTopic, spoken])
  function closeAnd(screen, params) {
    setOpen(false)
    push(screen, params)
  }
  return (
    <View style={styles.topBar}>
      {mode === 'home' ? (
        <View style={styles.brandRow}>
          <Logo size={44} />
          <Text style={styles.brand}>CajaFácil</Text>
        </View>
      ) : null}
      <View style={styles.navLine}>
        {onBack ? (
          <NavButton mark={<BackIcon />} label="Volver" hint="Volver a la pantalla anterior" onPress={onBack} />
        ) : <View />}
        <View style={styles.navRow}>
          {spoken ? <VoiceButton text={spoken} /> : null}
          {showMenu ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={open ? 'Cerrar el menú' : 'Abrir el menú'}
              accessibilityState={{ expanded: open }}
              onPress={() => setOpen((value) => !value)}
              hitSlop={6}
              style={({ pressed }) => [pressed && styles.pressed, { alignItems: 'center' }]}
            >
              <View
                style={{
                  minWidth: 64,
                  minHeight: 64,
                  borderRadius: 18,
                  borderWidth: 3,
                  borderColor: '#111111',
                  backgroundColor: '#FFE7A3',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 8,
                }}
              >
                <MenuMark open={open} />
                <Text style={{ color: '#111111', fontSize: 12, fontWeight: '800', marginTop: 3 }}>
                  {open ? 'Cerrar' : 'Menú'}
                </Text>
              </View>
            </Pressable>
          ) : null}
        </View>
      </View>
      {showMenu && open ? (
        <View
          style={{
            backgroundColor: dark ? '#161616' : '#FFFFFF',
            borderRadius: 20,
            borderWidth: contrast ? 3 : 2,
            borderColor: contrast ? '#111111' : dark ? '#3A3A3A' : '#E4E0D4',
            padding: 12,
            gap: 10,
          }}
        >
          {open ? (
            <Text style={{ color: dark ? '#FFFFFF' : '#1B1B1B', fontSize: 18, fontWeight: '800' }}>
              Elige una opción
            </Text>
          ) : null}
          {open && helpTopic ? (
            <MenuRow
              mark={<HelpIcon color="#4A3208" />}
              label="Ayuda"
              hint="Abrir ayuda de esta pantalla"
              backgroundColor="#FFE7A3"
              borderColor="#C6A04A"
              color="#4A3208"
              onPress={() => closeAnd('help', { topic: helpTopic })}
            />
          ) : null}
          {open ? (
            <MenuRow
              mark={<AccessIcon />}
              label="Accesibilidad"
              hint="Abrir la explicación de accesibilidad"
              backgroundColor="#FFFFFF"
              borderColor={contrast ? '#111111' : '#159AAB'}
              color={contrast ? '#111111' : '#0C6A76'}
              onPress={() => closeAnd('a11yGuide')}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  )
}

function IconTile({ bg, size = 40, children }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        backgroundColor: bg,
        borderWidth: 2,
        borderColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  )
}

function HouseFace() {
  return (
    <View style={{ width: 26, height: 22, alignItems: 'center' }}>
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: 13,
          borderRightWidth: 13,
          borderBottomWidth: 9,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: '#FFFFFF',
        }}
      />
      <View style={{ width: 16, height: 11, backgroundColor: '#FFFFFF', marginTop: -1, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{ width: 6, height: 7, borderTopLeftRadius: 2, borderTopRightRadius: 2, backgroundColor: '#0F4D28' }} />
      </View>
    </View>
  )
}

function CoinFace() {
  return (
    <View
      style={{
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: '#F6C445',
        borderWidth: 2,
        borderColor: '#FFF6D0',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Glyph style={{ color: '#6B3E00', fontSize: 11, fontWeight: '900', lineHeight: 13 }}>S/</Glyph>
    </View>
  )
}

function DebtFace() {
  return (
    <View style={{ width: 28, height: 22 }}>
      <View style={{ position: 'absolute', left: 0, top: 2, width: 16, height: 18, borderRadius: 3, backgroundColor: '#FFFFFF', paddingHorizontal: 2, paddingVertical: 3, justifyContent: 'space-between' }}>
        <View style={{ height: 2, borderRadius: 1, backgroundColor: '#B15509' }} />
        <View style={{ height: 2, width: '70%', borderRadius: 1, backgroundColor: '#B15509' }} />
        <View style={{ height: 2, width: '85%', borderRadius: 1, backgroundColor: '#B15509' }} />
      </View>
      <View style={{ position: 'absolute', right: 0, top: 0, alignItems: 'center' }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFFFFF' }} />
        <View style={{ width: 12, height: 6, marginTop: 1, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: '#FFFFFF' }} />
      </View>
    </View>
  )
}

function MeFace() {
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFFFFF' }} />
      <View style={{ width: 20, height: 9, marginTop: 2, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: '#FFFFFF' }} />
    </View>
  )
}

export function Dock() {
  const styles = useUiStyles()
  const { dark, contrast, scale } = useLook()
  const { route, draft, go, goHome, clearSale, navigationGuard } = useApp()
  const [ask, setAsk] = useState(null)
  const name = route?.name
  const tabs = [
    { id: 'home', label: 'Inicio' },
    { id: 'balance', label: 'Balance' },
    { id: 'fiados', label: 'Fiados' },
    { id: 'account', label: 'Cuenta' },
  ]

  function selected(id) {
    if (id === 'home') return name === 'home'
    if (id === 'balance') return name === 'balance'
    if (id === 'fiados') return ['fiados', 'fiadoName', 'fiadoAmount', 'person', 'cobroAmount', 'cobroPay'].includes(name)
    return ['account', 'settings'].includes(name)
  }

  function goTab(id) {
    if (['saleAmount', 'salePay'].includes(name)) clearSale()
    if (id === 'home') {
      goHome()
      return
    }
    go([{ name: 'home' }, { name: id }])
  }

  function open(id) {
    if (name === id) return
    const sale = draft.sale || {}
    const dirty = sale.cents > 0 || sale.pendingCents > 0 || (sale.lines || []).length > 0 || Boolean(sale.clientName)
    const leavingSale = ['saleAmount', 'salePay'].includes(name)
    if (leavingSale && dirty) {
      setAsk(id)
      return
    }
    if (name === 'settings' && navigationGuard) {
      navigationGuard(id)
      return
    }
    goTab(id)
  }

  return (
    <>
      <View style={styles.dock}>
        {tabs.map((tab) => {
          const on = selected(tab.id)
          const tiles = {
            home: { bg: colors.green, soft: dark ? '#123524' : colors.greenSoft, mark: <HouseFace /> },
            balance: { bg: colors.blue, soft: dark ? '#1A2744' : colors.blueSoft, mark: <CoinFace /> },
            fiados: { bg: colors.brown, soft: dark ? '#2C2418' : colors.amberSoft, mark: <DebtFace /> },
            account: { bg: colors.purple, soft: dark ? '#2A1840' : colors.purpleSoft, mark: <MeFace /> },
          }
          const tile = tiles[tab.id]
          const color = on ? toneColor(tile.bg, dark) : dark ? '#FFFFFF' : contrast ? '#111111' : '#1B1B1B'
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: on }}
              onPress={() => open(tab.id)}
              style={({ pressed }) => [
                styles.dockItem,
                { minHeight: Math.round(72 * Math.min(scale, 1.15)) },
                on && { backgroundColor: tile.soft },
                pressed && { opacity: 0.82 },
              ]}
            >
              <IconTile bg={tile.bg}>{tile.mark}</IconTile>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.dockLabel, { color, fontSize: 13 }]}>{tab.label}</Text>
            </Pressable>
          )
        })}
      </View>
      {ask ? (
        <ModalCard title={SALE_LEAVE_TITLE} body={SALE_LEAVE_BODY}>
          <Button label="Seguir en la venta" onPress={() => setAsk(null)} />
          <Button
            label="Salir de la venta"
            variant="red"
            onPress={() => {
              const next = ask
              setAsk(null)
              goTab(next)
            }}
          />
        </ModalCard>
      ) : null}
    </>
  )
}

export function Button({ label, onPress, variant = 'green', disabled = false }) {
  const styles = useUiStyles()
  const { dark, contrast } = useLook()
  const palette = {
    green: { bg: colors.green, text: colors.white },
    brown: { bg: colors.brown, text: colors.white },
    blue: { bg: colors.blue, text: colors.white },
    purple: { bg: colors.purple, text: colors.white },
    teal: { bg: colors.teal, text: colors.white },
    red: { bg: colors.red, text: colors.white },
    navy: { bg: colors.navy, text: colors.white },
    outline: { bg: dark ? '#161616' : colors.white, text: dark ? '#FFFFFF' : contrast ? '#111111' : colors.text, border: dark ? '#3A3A3A' : contrast ? '#111111' : colors.line },
  }
  const tone = disabled
    ? { bg: dark ? '#2C2C2C' : colors.disabled, text: dark ? '#D0D0D0' : colors.disabledText, border: dark ? '#2C2C2C' : colors.disabled }
    : palette[variant]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: tone.bg, borderColor: tone.border || tone.bg },
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text numberOfLines={2} style={[styles.buttonText, { color: tone.text, textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  )
}

export function Field({ label, hint, style, ...props }) {
  const styles = useUiStyles()
  const { dark, scale } = useLook()
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={dark ? '#C8C4B8' : '#A3A093'}
        style={[styles.input, { fontSize: Math.round(16 * scale), minHeight: Math.round(52 * Math.min(scale, 1.25)) }, style]}
        {...props}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  )
}

export function NameField({ label, value, onChangeText, placeholder = 'Luis' }) {
  const screen = useScreenStyles()
  const { dark } = useLook()
  const [hearing, setHearing] = useState(false)
  const [note, setNote] = useState('')
  const stopRef = useRef(null)
  const hearingRef = useRef(false)
  const heardRef = useRef(value)
  const valueRef = useRef(value)
  valueRef.current = value

  useEffect(() => {
    return () => {
      hearingRef.current = false
      if (stopRef.current) stopRef.current()
      stopAloud()
    }
  }, [])

  function stop() {
    hearingRef.current = false
    setHearing(false)
    if (!stopRef.current) return
    const end = stopRef.current
    stopRef.current = null
    end()
  }

  function toggle() {
    if (hearingRef.current) {
      stop()
      const heard = (heardRef.current || valueRef.current).trim()
      setNote(heard.length >= 2 ? `Quedó registrado: ${heard}` : 'No escuché el nombre. Toca otra vez.')
      return
    }
    if (!canListen()) {
      const message = 'En este celular no puedo escuchar. Escribe el nombre.'
      setNote(message)
      speakAloud(message)
      return
    }
    stopAloud()
    hearingRef.current = true
    heardRef.current = valueRef.current
    setHearing(true)
    setNote('Habla el nombre.')
    stopRef.current = startListening({
      onLive: (text) => {
        if (!hearingRef.current) return
        const name = spokenName(text)
        if (!name) return
        heardRef.current = name
        onChangeText(name)
      },
      onPhrase: () => {},
      onEnd: () => stop(),
      onError: (code) => {
        stop()
        const message = code === 'not-allowed'
          ? 'Permite el micrófono para decir el nombre.'
          : 'No pude escuchar. Toca Decir el nombre otra vez.'
        setNote(message)
        speakAloud(message)
      },
    })
  }

  const ink = toneColor(hearing ? colors.red : colors.green, dark)
  return (
    <View style={{ marginBottom: 8 }}>
      <Field
        label={label}
        value={value}
        placeholder={placeholder}
        autoCapitalize="words"
        onChangeText={onChangeText}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={hearing ? 'Dejar de escuchar el nombre' : 'Decir el nombre'}
        onPress={toggle}
        style={({ pressed }) => [
          screen.hearBtn,
          {
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderColor: ink,
            minHeight: 60,
          },
          pressed && { opacity: 0.86 },
        ]}
      >
        <MicMark size={24} color={ink} />
        <Text style={[screen.hearText, { color: ink }]}>{hearing ? 'Te escucho' : 'Decir el nombre'}</Text>
      </Pressable>
      {note && !hearing ? <Text style={screen.hearNote}>{note}</Text> : null}
    </View>
  )
}

export function Step({ children }) {
  const styles = useUiStyles()
  return <Text style={styles.step}>{children}</Text>
}

export function Title({ children }) {
  const styles = useUiStyles()
  return <Text style={styles.title}>{children}</Text>
}

export function Sub({ children }) {
  const styles = useUiStyles()
  return <Text style={styles.sub}>{children}</Text>
}

export function ErrorText({ children }) {
  const styles = useUiStyles()
  if (!children) return null
  return <Text style={styles.error}>{children}</Text>
}

export function Note({ children }) {
  const styles = useUiStyles()
  return (
    <View style={styles.note}>
      <Text style={styles.noteText}>{children}</Text>
    </View>
  )
}

export function MoneyBig({ cents, label, color = colors.text }) {
  const styles = useUiStyles()
  return (
    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={[styles.money, { color, textAlign: 'center' }]}>
      {label || formatMoney(cents)}
    </Text>
  )
}

export function Keypad({ onDigit, onDelete, onAdd, onEquals, onDot, addEnabled = true, showDot = false, keyHeight = 58 }) {
  const styles = useUiStyles()
  const { keyHeight: fitted, short } = usePhone()
  const { scale, spacing } = useLook()
  const grow = Math.min(1.28, Math.max(scale, spacing > 1 ? 1.08 : 1))
  const height = Math.round(Math.min(keyHeight, fitted) * grow)
  const gap = short ? 8 : 10
  const rows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ]
  if (!onAdd) {
    return (
      <View style={{ gap }}>
        {rows.map((row) => (
          <View key={row.join('')} style={styles.keyRow}>
            {row.map((key) => (
              <Key key={key} label={key} height={height} onPress={() => onDigit(Number(key))} />
            ))}
          </View>
        ))}
        <View style={styles.keyRow}>
          {showDot ? <Key label="." height={height} muted={!onDot} onPress={onDot} /> : <View style={{ flex: 1 }} />}
          <Key label="0" height={height} onPress={() => onDigit(0)} />
          <Key label="⌫" height={height} danger onPress={onDelete} />
        </View>
      </View>
    )
  }
  return (
    <View style={{ gap }}>
      {rows.map((row) => (
        <View key={row.join('')} style={styles.keyRow}>
          {row.map((key) => (
            <Key key={key} label={key} height={height} onPress={() => onDigit(Number(key))} />
          ))}
          {row[0] === '1' ? <Key label="⌫" height={height} danger onPress={onDelete} /> : null}
          {row[0] === '4' ? <Key label="+" height={height} accent pulse={addEnabled} onPress={onAdd} /> : null}
          {row[0] === '7' ? <Key label="=" height={height} result onPress={onEquals} /> : null}
        </View>
      ))}
      <View style={styles.keyRow}>
        <Key label="." height={height} onPress={onDot} />
        <Key label="0" height={height} grow={2} onPress={() => onDigit(0)} />
        <View style={{ flexGrow: 1, flexBasis: 0, height }} />
      </View>
    </View>
  )
}

function EraseMark() {
  const { dark } = useLook()
  return (
    <View style={{ width: 26, height: 22, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 12,
          height: 12,
          borderLeftWidth: 3,
          borderBottomWidth: 3,
          borderColor: toneColor(colors.red, dark),
          transform: [{ rotate: '45deg' }],
          marginLeft: 4,
        }}
      />
    </View>
  )
}

function Key({ label, onPress, height, grow = 1, fill = false, danger = false, muted = false, accent = false, result = false, pulse = false }) {
  const styles = useUiStyles()
  const { dark } = useLook()
  const glow = useRef(new Animated.Value(1)).current
  const name = label === '⌫' ? 'Borrar el último número' : label === '+' ? 'Sumar este monto' : label === '=' ? 'Igual, dejar el total' : label === '.' ? 'Punto decimal' : label
  const background = result ? colors.green : accent ? colors.blue : danger ? (dark ? '#3A1618' : colors.redSoft) : dark ? '#2A2A2A' : colors.white
  const edge = result ? '#0F4D28' : accent ? '#163AA8' : danger ? '#E3B0AD' : dark ? '#2A2A2A' : '#D5D0C4'
  const symbol = label === '+' || label === '.' || label === '='

  useEffect(() => {
    if (!pulse) {
      glow.setValue(1)
      return undefined
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 0.82, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
        Animated.timing(glow, { toValue: 1, duration: 520, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeMotion }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [glow, pulse])

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={muted}
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        {
          flexGrow: fill ? 1 : grow,
          flexShrink: !fill && grow === 0 ? 0 : 1,
          flexBasis: fill ? 0 : grow === 0 ? undefined : 0,
          height: fill ? undefined : height,
          width: fill || grow === 0 ? '100%' : undefined,
          minHeight: height,
          backgroundColor: background,
          borderBottomColor: edge,
          borderBottomWidth: pressed ? 1 : 4,
          transform: [{ translateY: pressed ? 3 : 0 }],
        },
        muted && { opacity: 0.45 },
      ]}
    >
      {label === '⌫' ? <EraseMark /> : accent ? (
        <Animated.Text style={{ color: '#FFFFFF', fontSize: 40, fontWeight: '800', opacity: glow, lineHeight: 46 }}>+</Animated.Text>
      ) : (
        <Text style={[styles.keyText, symbol && { fontSize: 34, lineHeight: 40 }, danger && { color: colors.red }, result && { color: '#FFFFFF', fontSize: 40, lineHeight: 46 }]}>{label}</Text>
      )}
    </Pressable>
  )
}

export function Otp({ value, secret = false, onPress, onChangeText }) {
  const styles = useUiStyles()
  const inputRef = useRef(null)
  const editable = typeof onChangeText === 'function'

  function handleChange(text) {
    const digits = text.replace(/\D/g, '').slice(0, 6)
    onChangeText(digits)
    if (digits.length === 6) {
      inputRef.current?.blur()
      Keyboard.dismiss()
    }
  }

  return (
    <View style={styles.otpRow}>
      {editable ? (
        <TextInput
          ref={inputRef}
          accessibilityLabel="Código de 6 dígitos"
          keyboardType="number-pad"
          value={value}
          maxLength={6}
          secureTextEntry={secret}
          accessible={false}
          onChangeText={handleChange}
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
        />
      ) : null}
      {Array.from({ length: 6 }, (_, index) => {
        const char = value[index] || ''
        const active = index === value.length
        const handlePress = () => {
          onPress?.(index)
          if (editable) inputRef.current?.focus()
        }
        return (
          <Pressable
            key={index}
            accessibilityRole={editable || onPress ? 'button' : undefined}
            accessibilityLabel={editable || onPress ? `Casilla ${index + 1} del código` : undefined}
            disabled={!editable && !onPress}
            onPress={handlePress}
            style={[
              styles.otp,
              (char || active) && { borderColor: colors.green },
            ]}
          >
            <Text style={styles.otpText}>{secret ? (char ? '•' : '') : char}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function FrontPlane({ cents, title, detail, confirmLabel, variant = 'green', ink = colors.green, onConfirm, onBack }) {
  const { dark } = useLook()
  useEffect(() => {
    speakAloud(`Mira el total de frente. ${spokenMoney(cents)}. ${detail}. Toca ${confirmLabel} si es correcto, o Volver si no.`)
    return () => {
      stopAloud()
    }
  }, [cents, detail, confirmLabel])
  return (
    <View
      accessibilityViewIsModal
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 40,
        elevation: 40,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        justifyContent: 'flex-end',
        padding: 16,
      }}
    >
      <View
        style={{
          backgroundColor: dark ? '#161616' : colors.white,
          borderRadius: 28,
          borderWidth: 1,
          borderColor: dark ? '#2A2A2A' : colors.line,
          padding: 22,
        }}
      >
        <Text style={{ textAlign: 'center', color: colors.muted, fontSize: 15, fontWeight: '700', marginBottom: 6 }}>
          Revisa antes de guardar
        </Text>
        <Text style={{ textAlign: 'center', color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: 8 }}>
          {title}
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          style={{ textAlign: 'center', color: ink, fontSize: 44, fontWeight: '800', marginBottom: 8 }}
        >
          {formatMoney(cents)}
        </Text>
        <Text style={{ textAlign: 'center', color: colors.text, fontSize: 18, lineHeight: 26, marginBottom: 18 }}>
          {detail}
        </Text>
        <View style={{ gap: 10 }}>
          <Button label={confirmLabel} variant={variant} onPress={onConfirm} />
          <Button label="Volver" variant="outline" onPress={onBack} />
        </View>
      </View>
    </View>
  )
}

export function ModalCard({ title, body, children }) {
  const styles = useUiStyles()
  return (
    <View style={styles.modalRoot}>
      <View style={styles.modalCard}>
        <View style={styles.warnIcon}>
          <Text style={{ color: colors.red, fontSize: 18, fontWeight: '800' }}>!</Text>
        </View>
        <Text style={styles.modalTitle}>{title}</Text>
        <Text style={styles.modalBody}>{body}</Text>
        <View style={{ gap: 10, marginTop: 16 }}>{children}</View>
      </View>
    </View>
  )
}

export function YapeMark({ size = 32 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: '#742284',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: size * 0.28,
          height: size * 0.28,
          borderRadius: size,
          backgroundColor: '#FFFFFF',
          marginTop: size * 0.16,
        }}
      />
      <View
        style={{
          width: size * 0.62,
          height: size * 0.34,
          borderTopLeftRadius: size,
          borderTopRightRadius: size,
          backgroundColor: '#FFFFFF',
          marginTop: size * 0.05,
        }}
      />
    </View>
  )
}

export function PlinMark({ size = 32 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: '#00B894',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
      }}
    >
      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: Math.max(9, Math.round(size * 0.28)) }}>
        plin
      </Text>
    </View>
  )
}

export function YapePanel({ brand = 'yape', cents, phone, qr, note = '', onNote, showNote = true }) {
  const styles = useScreenStyles()
  const ui = useUiStyles()
  const [hearing, setHearing] = useState(false)
  const [hearNote, setHearNote] = useState('')
  const stopHear = useRef(null)
  const hearingRef = useRef(false)
  const shown = formatPhone(phone)
  const money = formatMoney(cents)
  const { dark, scale } = useLook()
  const plin = brand === 'plin'
  const name = plin ? 'Plin' : 'Yape'
  const color = plin ? colors.teal : colors.purple
  function stopNote() {
    hearingRef.current = false
    setHearing(false)
    if (!stopHear.current) return
    const stop = stopHear.current
    stopHear.current = null
    stop()
  }

  useEffect(() => {
    return () => {
      hearingRef.current = false
      setHearing(false)
      if (!stopHear.current) return
      const stop = stopHear.current
      stopHear.current = null
      stop()
    }
  }, [brand])

  function toggleNote() {
    if (hearingRef.current) {
      stopNote()
      return
    }
    if (!canListen()) {
      const message = 'Aquí no puedo escuchar. Escribe el número.'
      setHearNote(message)
      speakAloud(message)
      return
    }
    setHearNote('')
    hearingRef.current = true
    setHearing(true)
    stopAloud()
    stopHear.current = startListening({
      onLive: (text) => {
        const digits = spokenDigits(text)
        if (digits && onNote) onNote(digits)
      },
      onPhrase: () => {},
      onError: (code) => {
        stopNote()
        const message = code === 'not-allowed'
          ? 'Permite el micrófono para decir el número.'
          : 'No pude escuchar. Toca Decir otra vez.'
        setHearNote(message)
        speakAloud(message)
      },
      onEnd: () => stopNote(),
    })
  }

  return (
    <View style={[styles.payCard, { borderColor: plin ? '#B7E8DC' : '#D9C7F5' }]}>
      <View style={styles.payBrand}>
        {plin ? <PlinMark size={52} /> : <YapeMark size={52} />}
        <Text style={[styles.payBrandName, { fontSize: 22, color }]}>{name}</Text>
      </View>
      <Text style={styles.payHint}>
        {qr ? `El cliente abre ${name} y escanea este QR.` : `Pago por ${name} al número registrado.`}
      </Text>
      {qr ? (
        <View style={[styles.qrBox, { width: '100%', maxWidth: 252, alignItems: 'center' }]}>
          <Image
            source={{ uri: qr }}
            resizeMode="contain"
            style={{ width: '100%', maxWidth: 220, aspectRatio: 1 }}
            accessibilityLabel={`QR de ${name}`}
          />
        </View>
      ) : null}
      <Text style={styles.payLabel}>Monto a pagar</Text>
      <Text style={[styles.payAmount, { color }]}>{money}</Text>
      {shown ? <Text style={styles.payPhone}>Al número {shown}</Text> : null}
      {showNote ? (
        <View style={styles.payField}>
          <Text style={ui.label}>N.° de operación</Text>
          <View style={styles.noteRow}>
            <TextInput
              value={note}
              placeholder="Ejemplo: 123456"
              placeholderTextColor={dark ? '#C8C4B8' : '#A3A093'}
              keyboardType="number-pad"
              onChangeText={onNote}
              style={[
                ui.input,
                { flexGrow: 1, flexBasis: 140, minWidth: 0, fontSize: Math.round(16 * scale), minHeight: Math.round(52 * Math.min(scale, 1.25)) },
                hearing && { borderColor: colors.red, borderWidth: 2 },
              ]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={hearing ? 'Dejar de escuchar el número' : 'Decir el número de operación'}
              onPress={toggleNote}
              style={({ pressed }) => [
                styles.noteListen,
                { backgroundColor: hearing ? colors.red : colors.green },
                pressed && { opacity: 0.86 },
              ]}
            >
              <MicMark size={22} />
              <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>{hearing ? 'Alto' : 'Decir'}</Text>
            </Pressable>
          </View>
          <Text style={ui.hint}>{hearNote || 'Escríbelo o toca Decir y habla el número.'}</Text>
        </View>
      ) : null}
    </View>
  )
}

export function MethodOption({ method, selected, onPress, leading }) {
  const styles = useUiStyles()
  const { narrow } = usePhone()
  const { dark } = useLook()
  const picture = leading || (method.label === 'Efectivo' ? (
    <IconTile bg={colors.blue} size={36}><CoinFace /></IconTile>
  ) : method.label === 'Fiado' ? (
    <IconTile bg={colors.brown} size={36}><DebtFace /></IconTile>
  ) : null)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={method.label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.method,
        narrow && { paddingHorizontal: 10 },
        {
          backgroundColor: selected ? method.color : methodSurface(method, dark),
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
        {picture}
        <Text
          numberOfLines={2}
          style={[
            styles.methodText,
            { color: selected ? colors.white : method.color, textAlign: picture ? 'left' : 'center', flex: 1 },
          ]}
        >
          {method.label}
        </Text>
      </View>
      {selected ? <Text style={styles.check}>✓</Text> : <View style={{ width: 18 }} />}
    </Pressable>
  )
}
