# Commute Logger for iPhone

Two iOS Shortcuts that add one line to a CSV file in iCloud Drive every time your iPhone connects to, or disconnects from, your car's Bluetooth. Each line has the time and the phone's GPS position.

There is no app to install and no account to create. The data stays in your own iCloud Drive. What you do with it afterwards is up to you.

```
start,2026-11-25 08:07:32,48.856600,2.352200
end,2026-11-25 08:29:35,48.870100,2.331800
```

## What you need

- An iPhone with iCloud Drive turned on. Recent iOS (17 or later) is recommended, because Bluetooth automations can then run without asking. This was built and tested on one iPhone and one car, so reports from other setups are welcome.
- A car that your iPhone connects to over Bluetooth.

## Install

### 1. Add the two shortcuts

On your iPhone, download both files and open them. Each one opens in the Shortcuts app, where you tap **Add Shortcut**.

- [Commute Start.shortcut](shortcuts/Commute%20Start.shortcut)
- [Commute End.shortcut](shortcuts/Commute%20End.shortcut)

In the Files app, tapping a downloaded `.shortcut` file opens it in Shortcuts.

### 2. Allow location, once

Run each shortcut by hand once and allow location access when asked. Then open **Settings › Privacy & Security › Location Services › Shortcuts** and choose **Always**, with **Precise Location** on. Without this, the automations can't read your position while the phone is in your pocket.

Running them by hand adds two test lines to the file (a `start` and an `end`, seconds apart). You can delete them or ignore them.

### 3. Create the two automations

Automations can't be shared, so this step is done on your own phone. It is also where you choose your car.

1. Open Shortcuts, go to the **Automation** tab and tap **+**.
2. Choose **Bluetooth**, then **Choose** and pick your car from the list.
3. Tick **Is Connected** and untick **Is Disconnected**. Tap **Next**.
4. Add the action **Run Shortcut** and choose **Commute Start**. Tap **Next**.
5. Select **Run Immediately** and turn **Notify When Run** off. Tap **Done**.
6. Repeat 1 to 5 for **Is Disconnected** only, running **Commute End**.

The wording of the menus changes a little between iOS versions.

### 4. Drive, then look at the file

Open the Files app and go to **iCloud Drive › Shortcuts › Commute › `events.csv`**. The folder and the file are created by the first event, so they won't exist until then.

## The data

Each row is `event,timestamp,lat,lon`.

| Column | Meaning |
|---|---|
| `event` | `start` when the car connects, `end` when it disconnects |
| `timestamp` | `yyyy-MM-dd HH:mm:ss` in the phone's local time |
| `lat`, `lon` | Decimal degrees with a dot and six decimals. Written as text, so phones set to a region that uses commas for decimals (France, for example) still produce a valid CSV. |

The file has no header row. Add `event,timestamp,lat,lon` as the first line if your tool expects one.

### The key-on pattern

In many cars Bluetooth connects when you turn the key to the first position, drops while the engine starts, and connects again a second later. One drive therefore looks like this:

```
start,2026-11-25 08:07:32,48.856600,2.352200
end,2026-11-25 08:07:43,48.856600,2.352200
start,2026-11-25 08:07:44,48.856600,2.352200
end,2026-11-25 08:29:35,48.870100,2.331800
```

To turn rows into drives, pair each `start` with the next `end`, then join two pairs when the second `start` follows the previous `end` by less than about 90 seconds. Drop anything shorter than a minute. In the author's data this merged every reconnect and left clean drives.

## Good to know

- **No GPS fix, no row.** If the phone can't get a position when the event fires, the shortcut stops and that event is lost.
- **iOS sometimes skips an automation**, and Bluetooth disconnect events are reported as less reliable on some phones and cars. Expect the odd `start` with no `end`.
- **The position is where the phone was at that moment.** For `end`, that is where you parked.
- **Only start and end points are logged**, so there is no route and no distance travelled.
- **The file is your location history.** Anyone you send it to learns where you live and work.

## How it works

Each shortcut does the same few things:

1. Get the current location.
2. Take the latitude and longitude as text and keep six decimals.
3. Format the current date and time.
4. Append `event,timestamp,lat,lon` as one line to `Commute/events.csv` in the Shortcuts folder of iCloud Drive.

You can open either shortcut in the Shortcuts app to see exactly what it does. Neither one sends data anywhere.

## Analyse it with your favorite LLM

The file is plain text, so any LLM can read it. Upload `events.csv`, or paste its contents, with a prompt like this:

> Here is a CSV of my car's Bluetooth connect (start) and disconnect (end) events. Columns: event, timestamp (local time), lat, lon. There is no header row. Bluetooth drops for a second while the engine starts, so merge an end followed by a start less than 90 seconds later into one drive, and ignore anything shorter than a minute. Then list my drives with departure time, arrival time, duration and straight-line distance. Group the start and end points into places and guess which are home and work. Finally, show my average commute duration by weekday and by departure hour.

Other things to ask: which day has the slowest commute, how often you stop on the way home, what time to leave to arrive by 9, or a map of your drives.

Your file shows where you live and work. Check what the service does with uploaded files before you send it, or use a model that runs on your own computer.

## License

MIT, see [LICENSE](LICENSE).
