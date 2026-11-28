// ========================================
// HOLOSUGI 독거노인 안전 확인 시스템
//
// PIR 센서      : P1
// 초음파 센서   : P2  ← 추가
// 외부 LED      : P13
// 외부 능동부저 : P14
// 내장 스피커 음량 : 80
//
// 시작 후 60초 준비
// 움직임 10초 없음 → 경보
//
// 움직임 판단:
// 1. PIR 움직임 감지
// 2. 초음파 거리 5cm 이상 변화
//
// 대기 중:
// H O L O S U G I 반복
//
// 경보:
// LED 계속 ON
// 외부 부저 계속 ON
// 내장 스피커 삐삐삐 반복
//
// 경보 후 움직임이 생겨도 유지
// A 버튼을 눌러야 경보 해제
//
// BLE UART 상태 전송
// ========================================


// ========================================
// 변수
// ========================================

let alarm = false

let lastMotionTime = 0
let lastLetterTime = 0

let letterIndex = 0
let letters = "HOLOSUGI"

let currentState = ""
let bleConnected = false

// 경보음 시작 시간
let alarmStartTime = 0

// 현재 내장 스피커가 울리는지
let speakerOn = false


// ========================================
// ★ 초음파 센서 관련 변수 추가
// ========================================

// 이전에 측정한 거리
let lastDistance = 0

// 현재 거리
let currentDistance = 0

// 마지막 초음파 측정 시간
let lastSonarCheck = 0

// 초음파 센서가 움직임을 감지했는지
let sonarMotion = false

// 거리 변화 기준
// 이전 거리와 5cm 이상 달라지면 움직임으로 판단
let SONAR_CHANGE = 5


// ========================================
// micro:bit 내장 스피커
// ========================================

music.setBuiltInSpeakerEnabled(true)

// 내장 스피커 음량만 80
music.setVolume(80)


// ========================================
// BLE 시작
// ========================================

bluetooth.startUartService()


bluetooth.onBluetoothConnected(function () {

    bleConnected = true

    bluetooth.uartWriteString(
        currentState + "\n"
    )

})


bluetooth.onBluetoothDisconnected(function () {

    bleConnected = false

})


// ========================================
// BLE 상태 변경 함수
// ========================================

function setState(state: string) {

    if (currentState != state) {

        currentState = state

        if (bleConnected) {

            bluetooth.uartWriteString(
                state + "\n"
            )

        }

    }

}


// ========================================
// 경보 출력 전부 끄기
// ========================================

function stopAlarm() {

    // 외부 LED OFF
    pins.digitalWritePin(
        DigitalPin.P13,
        0
    )

    // 외부 부저 OFF
    pins.digitalWritePin(
        DigitalPin.P14,
        0
    )

    // 내장 스피커 OFF
    music.stopAllSounds()

    speakerOn = false

}


// ========================================
// 처음 시작
// ========================================

stopAlarm()

setState("WARMUP")

basic.showString("W")


// PIR 센서 안정화
basic.pause(60000)


// ========================================
// 60초 후 감시 시작
// ========================================

lastMotionTime =
    input.runningTime()

lastLetterTime =
    input.runningTime()


// ========================================
// ★ 초음파 최초 거리 측정
// ========================================

lastDistance =
    sonarbit.sonarbit_distance(
        DigitalPin.P2
    )

lastSonarCheck =
    input.runningTime()


setState("WAIT")


// ========================================
// 메인 프로그램
// ========================================

basic.forever(function () {


    // ====================================
    // 가장 먼저 A 버튼 확인
    // ====================================

    if (
        alarm
        &&
        input.buttonIsPressed(Button.A)
    ) {

        // -------------------------------
        // 경보 상태 즉시 해제
        // -------------------------------

        alarm = false


        // LED + 외부 부저 + 내장 스피커
        // 전부 끄기
        stopAlarm()


        // 무감지 타이머 다시 0초부터
        lastMotionTime =
            input.runningTime()


        // HOLOSUGI 다시 처음부터
        letterIndex = 0

        lastLetterTime =
            input.runningTime()


        // =================================
        // ★ 초음파 기준 거리도 다시 설정
        // =================================

        lastDistance =
            sonarbit.sonarbit_distance(
                DigitalPin.P2
            )

        lastSonarCheck =
            input.runningTime()


        // BLE 상태
        setState("WAIT")


        // 경보 해제 확인 표시
        basic.showIcon(
            IconNames.Yes
        )


        // 버튼 떼는 동안 아주 잠깐 대기
        basic.pause(200)

    }


    // ====================================
    // 경보 상태
    // ====================================

    if (alarm) {


        // -------------------------------
        // 외부 LED 계속 ON
        // -------------------------------

        pins.digitalWritePin(
            DigitalPin.P13,
            1
        )


        // -------------------------------
        // 외부 능동 부저 계속 ON
        // -------------------------------

        pins.digitalWritePin(
            DigitalPin.P14,
            1
        )


        // -------------------------------
        // 경고 화면
        // -------------------------------

        basic.showIcon(
            IconNames.No
        )


        // =================================
        // 내장 스피커 삐삐삐
        //
        // 0~150ms       삐
        // 150~250ms     쉼
        // 250~400ms     삐
        // 400~500ms     쉼
        // 500~650ms     삐
        // 650~1000ms    쉼
        //
        // 이후 반복
        // =================================

        let alarmTime =
            input.runningTime()
            - alarmStartTime

        let cycle =
            alarmTime % 1000


        // 삐 구간
        let shouldBeep =
            cycle < 150
            ||
            (cycle >= 250 && cycle < 400)
            ||
            (cycle >= 500 && cycle < 650)


        // -------------------------------
        // 스피커 ON
        // -------------------------------

        if (
            shouldBeep
            &&
            !speakerOn
        ) {

            music.ringTone(988)

            speakerOn = true

        }


        // -------------------------------
        // 스피커 OFF
        // -------------------------------

        if (
            !shouldBeep
            &&
            speakerOn
        ) {

            music.stopAllSounds()

            speakerOn = false

        }


    } else {


        // ====================================
        // 경보가 아닐 때는
        // 내장 스피커 확실히 OFF
        // ====================================

        if (speakerOn) {

            music.stopAllSounds()

            speakerOn = false

        }


        // ====================================
        // ★ 초음파 센서 확인
        //
        // 200ms마다 거리 측정
        // ====================================

        sonarMotion = false


        if (
            input.runningTime()
            - lastSonarCheck
            >= 200
        ) {


            // 현재 거리 측정
            currentDistance =
                sonarbit.sonarbit_distance(
                    DigitalPin.P2
                )


            // --------------------------------
            // 정상 측정 범위일 때만 사용
            //
            // Sonar:bit:
            // 약 4cm ~ 400cm
            // --------------------------------

            if (
                currentDistance >= 4
                &&
                currentDistance <= 400
            ) {


                // 이전 거리도 정상값일 때
                if (
                    lastDistance >= 4
                    &&
                    lastDistance <= 400
                ) {


                    // 거리 차이 계산
                    let distanceChange =
                        Math.abs(
                            currentDistance
                            - lastDistance
                        )


                    // =========================
                    // 5cm 이상 변화
                    // → 움직임으로 판단
                    // =========================

                    if (
                        distanceChange
                        >= SONAR_CHANGE
                    ) {

                        sonarMotion = true

                        // 10초 타이머 초기화
                        lastMotionTime =
                            input.runningTime()

                    }

                }


                // 현재 거리를
                // 다음 측정의 기준으로 저장
                lastDistance =
                    currentDistance

            }


            lastSonarCheck =
                input.runningTime()

        }


        // ====================================
        // PIR 센서 + 초음파 센서 확인
        // ====================================
        //
        // 둘 중 하나라도 움직임 감지하면
        // 정상 움직임으로 판단
        // ====================================

        if (
            pins.digitalReadPin(
                DigitalPin.P1
            ) == 1
            ||
            sonarMotion
        ) {


            // -------------------------------
            // 움직임 감지
            // -------------------------------

            lastMotionTime =
                input.runningTime()


            setState("MOTION")


            basic.showIcon(
                IconNames.Heart
            )


        } else {


            // ====================================
            // 움직임 없음
            // ====================================

            setState("WAIT")


            let noMotionTime =
                input.runningTime()
                - lastMotionTime


            // ====================================
            // 10초 이상 움직임 없음
            // ====================================

            if (
                noMotionTime >= 10000
            ) {


                // -------------------------------
                // 경보 시작
                // -------------------------------

                alarm = true


                // 경보음 타이머 시작
                alarmStartTime =
                    input.runningTime()


                speakerOn = false


                // LED ON
                pins.digitalWritePin(
                    DigitalPin.P13,
                    1
                )


                // 외부 부저 ON
                pins.digitalWritePin(
                    DigitalPin.P14,
                    1
                )


                // BLE
                setState("ALARM")


                // 경고 표시
                basic.showIcon(
                    IconNames.No
                )


            } else {


                // ====================================
                // H O L O S U G I 표시
                // ====================================

                if (
                    input.runningTime()
                    - lastLetterTime
                    >= 500
                ) {


                    basic.showString(
                        letters.charAt(
                            letterIndex
                        ),
                        100
                    )


                    letterIndex += 1


                    // I 다음 다시 H
                    if (
                        letterIndex
                        >= letters.length
                    ) {

                        letterIndex = 0

                    }


                    lastLetterTime =
                        input.runningTime()

                }

            }

        }

    }


    // 짧게만 대기
    // A 버튼 확인을 빠르게 하기 위함
    basic.pause(10)

})