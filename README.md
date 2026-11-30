# Elderly Safety Monitoring System

### HOLOSUGI

A micro:bit-based embedded system designed to detect inactivity and generate automated safety alerts for elderly individuals living alone. This educational prototype explores how sensor processing, state management, and wireless communication can support independent living.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![micro:bit](https://img.shields.io/badge/micro%3Abit-V2-555555?style=flat-square)
![MakeCode](https://img.shields.io/badge/Microsoft-MakeCode-6254A2?style=flat-square)
![Bluetooth LE](https://img.shields.io/badge/Bluetooth-LE-2457A6?style=flat-square)
![IoT](https://img.shields.io/badge/Embedded%20Systems-IoT-21856D?style=flat-square)

## Key Features

- Dual-sensor motion detection using PIR and ultrasonic distance measurements
- Automated inactivity monitoring with a configurable-in-code threshold
- Persistent visual and audible alarms that remain active even if motion resumes
- Manual alarm reset using button A
- Bluetooth Low Energy (BLE) UART status transmission
- On-device status indicators using the micro:bit LED matrix

## System Architecture

```mermaid
flowchart TD
    PIR["PIR sensor · P1"] --> MCU["micro:bit V2"]
    SONAR["Sonar:bit · P2"] --> MCU
    RESET["Button A · Manual reset"] --> MCU
    MCU --> LED["External LED · P13"]
    MCU --> BUZZER["Active buzzer · P14"]
    MCU --> SPEAKER["Built-in speaker"]
    MCU --> MATRIX["LED matrix"]
    MCU --> BLE["BLE UART · Connected client"]
```

The controller combines sensor readings, tracks elapsed inactivity time, manages alarm states, and controls local outputs. BLE provides status messages to a connected client rather than an independent internet notification service.

## Hardware Configuration

| Component | Pin / Interface | Function |
| --- | --- | --- |
| BBC micro:bit V2 | Controller | Sensor processing and state management |
| PIR motion sensor | P1 | Digital motion input |
| Sonar:bit ultrasonic sensor | P2 | Distance measurement |
| External LED | P13 | Visual alarm |
| External active buzzer | P14 | Audible alarm |
| Built-in speaker | Internal | Repeating alarm tone |
| LED matrix | Internal | Status display |
| Button A | Internal | Manual alarm reset |
| Bluetooth LE | UART service | Wireless status transmission |

Pin assignments describe the program's signal connections, not a complete electrical wiring diagram. Follow the component manufacturers' voltage, current, and wiring requirements.

## System Parameters

| Parameter | Configured value |
| --- | --- |
| Startup warm-up | 60 seconds |
| Inactivity threshold | 10 seconds |
| Ultrasonic sampling interval | 200 ms minimum elapsed-time target |
| Ultrasonic distance-change threshold | 5 cm |
| Accepted ultrasonic distance range | 4–400 cm |
| Built-in speaker volume | 80 / 255 |
| Alarm tone frequency | 988 Hz |
| Intended alarm tone cycle | 1 second |

The 10-second inactivity threshold is suitable for demonstrating the prototype, not for determining whether a person needs emergency assistance. Actual timing may vary with sensor response and blocking display operations.

## System Workflow

```mermaid
flowchart TD
    START([Start]) --> WARM["60-second warm-up"]
    WARM --> INIT["Initialize motion timer and distance baseline"]
    INIT --> READ["Check PIR and sample ultrasonic sensor when due"]
    READ --> MOTION{"Motion detected?"}
    MOTION -->|Yes| UPDATE["Reset inactivity timer / MOTION"]
    UPDATE --> READ
    MOTION -->|No| WAIT["WAIT"]
    WAIT --> TIME{"Inactivity >= 10 seconds?"}
    TIME -->|No| READ
    TIME -->|Yes| ALARM["Activate persistent alarm / ALARM"]
    ALARM --> BUTTON{"Button A pressed?"}
    BUTTON -->|No| ALARM
    BUTTON -->|Yes| CLEAR["Stop alarms and reset timer and distance baseline"]
    CLEAR --> READ
```

Motion is recognized if the PIR input is high or if two successive accepted ultrasonic readings differ by at least 5 cm. Invalid ultrasonic readings are excluded from distance-change calculations. During normal monitoring, motion resets the inactivity timer. Once the alarm is activated, it remains latched until button A is pressed.

The alarm turns on the external LED and active buzzer, displays a cross icon, and attempts to produce three short built-in speaker tones per second. During monitoring, the LED matrix displays a heart when motion is detected and cycles through the letters HOLOSUGI while waiting. A check mark confirms a manual reset.

## Communication Protocol

The Bluetooth UART service sends newline-terminated plain-text status messages.

| State | Meaning |
| --- | --- |
| `WARMUP` | Startup sensor stabilization |
| `WAIT` | Waiting for motion |
| `MOTION` | Motion detected |
| `ALARM` | Inactivity alarm activated |

The device sends its current state when a BLE connection is established. Subsequent messages are transmitted when the state changes and the client is connected. The program does not implement continuous telemetry, message acknowledgements, internet connectivity, or remote caregiver notifications. Local alarms do not require an active BLE connection.

## Getting Started

1. Open [Microsoft MakeCode for micro:bit](https://makecode.microbit.org/) and create a project.
2. Add the Bluetooth and compatible Sonar:bit extensions. The code uses the `bluetooth` and `sonarbit` namespaces; compatible extension versions are required.
3. Switch to JavaScript and copy the contents of [main.ts](./main.ts) into the editor.
4. Compile and download the program to a micro:bit V2.
5. Connect the hardware according to the signal pin table and the component documentation, with power disconnected during wiring.
6. After powering the prototype, allow the startup warm-up to finish. Test motion detection, inactivity alarms, and button A reset in a supervised demonstration.
7. To observe wireless status messages, connect a compatible BLE UART client to the micro:bit.

The repository contains the source file rather than a complete MakeCode project package; extension versions and build settings are not pinned.

## Project Structure

```text
elderly-safety-system/
├── main.ts
├── prototype.jpg
├── README.md
└── LICENSE
```

## Prototype

![HOLOSUGI Prototype](./prototype.jpg)

## Limitations

- Inactivity alone cannot establish whether a person is experiencing an emergency. Normal rest can trigger false alarms, and other moving objects can suppress alarms.
- PIR coverage, ultrasonic reflections, sensor placement, and gradual movement can affect detection.
- The ultrasonic threshold compares successive valid readings; slow movement may not be recognized by that sensor.
- Sensor faults do not have a dedicated diagnostic or fault-alert state.
- Blocking display calls and sensor operations may affect sampling, alarm timing, and button response.
- BLE communication requires a compatible connected client within range; disconnected alerts are not queued for later delivery.
- Alarm cancellation requires local button A input. No automatic recovery or remote reset is implemented.
- The source code does not establish clinical effectiveness, reliability, or measured false-alarm rates.

This is an educational prototype, not a certified medical or emergency monitoring device. It should not be relied upon as the sole means of keeping anyone safe.

## Future Development

- User-configurable inactivity thresholds
- Adaptive motion detection and filtering
- Sensor fault detection
- Remote caregiver notifications with delivery confirmation
- Event logging and a monitoring dashboard
- Hardware reliability, timing, and false-alarm testing

These are proposed improvements, not implemented features.

## License

Copyright (c) 2026 jinny-lab.

This project is source-available under the [Custom Modified Redistribution License](./LICENSE).

- Personal and commercial use, viewing, downloading, and modification are permitted.
- Redistribution of unmodified software is prohibited without prior written permission.
- Redistribution of substantively modified software is permitted provided the original copyright and license notices are retained, the original project is credited and linked, and the modifications are described.
- Cosmetic changes alone, including renaming identifiers or changing formatting or comments, do not qualify as substantive modifications.

Applicable legal rights, the GitHub Terms of Service, and third-party licenses remain unaffected. This educational prototype is not a certified medical or emergency monitoring device.
