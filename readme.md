#  TILT FIRE

A fast-paced arcade space shooter game built with React Native and Expo. Control your spaceship using your device's accelerometer and shoot down enemies!

![Game Screenshot](assets/WhatsApp%20Image%202025-11-21%20at%2015.12.05.jpeg)

## 🎮 Features

- **Tilt Controls**: Use your device's accelerometer to move the spaceship left and right
- **Touch to Shoot**: Tap anywhere on the screen to fire bullets
- **Progressive Difficulty**: Game gets harder as you level up
  - Enemy speed increases
  - Spawn rate increases
  - Faster background movement
- **Enemy Types**:
  - Normal enemies (10 points)
  - Elite enemies (20 points) - 20% spawn rate
- **Visual Effects**:
  - Animated starfield background
  - Particle explosion effects
  - Neon-styled UI with glowing effects
  - Engine glow on player ship
- **Level System**: Progress through levels based on score (every 100 points)

## 📱 Requirements

- iOS or Android device with accelerometer support
- Expo Go app (for testing)
- Node.js and npm/yarn

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/Aditya-Prakash14/mad_workshop.git
cd tilt-fire-template
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Scan the QR code with Expo Go app on your device

##  How to Play

1. **Move**: Tilt your device left or right to move the spaceship
2. **Shoot**: Tap anywhere on the screen to fire bullets
3. **Avoid**: Don't let enemies hit your ship!
4. **Score**: Destroy enemies to earn points
   - Normal enemy: 10 points
   - Elite enemy (gold): 20 points
5. **Level Up**: Reach 100, 200, 300+ points to advance levels

##  Game Mechanics

- **Base Enemy Speed**: 4 units/frame
- **Speed Scaling**: +0.5 units per level
- **Base Spawn Rate**: 1000ms
- **Spawn Scaling**: -50ms per level (minimum 200ms)
- **Bullet Speed**: 12 units/frame
- **Background Stars**: 50 stars with parallax scrolling

## 🏗️ Project Structure

```
tilt-fire-template/
├── App.js          # Main game logic and components
├── package.json    # Dependencies and scripts
├── app.json        # Expo configuration
├── index.js        # Entry point
├── assets/         # Game assets (if any)
└── readme.md       # This file
```

##  Dependencies

- `expo`: ~54.0.25
- `expo-sensors`: ~15.0.7 (Accelerometer support)
- `expo-status-bar`: ~3.0.8
- `react`: 19.1.0
- `react-native`: 0.81.5

##  Color Scheme

- **Background**: Deep Space Black (#050510)
- **Player Ship**: Cyan (#00f3ff)
- **Bullets**: Neon Red (#ff0055)
- **Normal Enemies**: Purple/Red border (#ff0055)
- **Elite Enemies**: Gold border (#ffd700)
- **Explosions**: Color-coded by enemy type

##  Future Enhancements

- [ ] Power-ups (shields, multi-shot, speed boost)
- [ ] Sound effects and background music
- [ ] High score persistence
- [ ] Multiple ship types
- [ ] Boss battles
- [ ] Different enemy patterns

##  License

This project is open source and available for educational purposes.

## 👨‍💻 Author

Aditya Prakash - [GitHub](https://github.com/Aditya-Prakash14)

---

Made with ❤️ using React Native & Expo