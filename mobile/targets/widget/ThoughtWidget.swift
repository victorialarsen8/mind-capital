import WidgetKit
import SwiftUI

struct Thought: TimelineEntry {
  let date: Date
  let quote: String
  let author: String
  let front: String
  let ink: String
  let muted: String
  let next: Date
}

struct Provider: TimelineProvider {
  func placeholder(in context: Context) -> Thought { Thought.sample }
  func getSnapshot(in context: Context, completion: @escaping (Thought) -> Void) { completion(Thought.load()) }
  func getTimeline(in context: Context, completion: @escaping (Timeline<Thought>) -> Void) {
    let entry = Thought.load()
    completion(Timeline(entries: [entry], policy: .after(entry.next)))
  }
}

extension Thought {
  static let sample = Thought(date: .now, quote: "Learning without thought is labour lost.", author: "Confucius", front: "#3e1520", ink: "#f6f0e6", muted: "#e4d2b0", next: .now.addingTimeInterval(3600))

  static func load() -> Thought {
    let defaults = UserDefaults(suiteName: "group.com.mindcapital.app")
    let raw = defaults?.string(forKey: "thought") ?? ""
    guard let data = raw.data(using: .utf8),
          let json = try? JSONSerialization.jsonObject(with: data) as? [String: String] else { return sample }
    let next = ISO8601DateFormatter().date(from: json["next"] ?? "") ?? Date().addingTimeInterval(3600)
    return Thought(
      date: .now,
      quote: json["quote"] ?? sample.quote,
      author: json["author"] ?? "",
      front: json["front"] ?? sample.front,
      ink: json["ink"] ?? sample.ink,
      muted: json["muted"] ?? sample.muted,
      next: next
    )
  }
}

struct ThoughtView: View {
  var entry: Thought
  @Environment(\.widgetFamily) var family

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text("MIND CAPITAL").font(.system(size: 10, weight: .medium)).tracking(1.2).foregroundStyle(Color(hex: entry.muted))
      Text(entry.quote).font(.system(size: family == .systemSmall ? 15 : 18, design: .serif)).foregroundStyle(Color(hex: entry.ink)).lineLimit(family == .systemSmall ? 4 : 5)
      Spacer(minLength: 0)
      Text(entry.author.uppercased()).font(.system(size: 10, weight: .medium)).tracking(1.4).foregroundStyle(Color(hex: entry.muted))
    }
    .padding(14)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .containerBackground(Color(hex: entry.front), for: .widget)
    .widgetURL(URL(string: "mindcapital://today"))
  }
}

struct ThoughtWidget: Widget {
  let kind = "ThoughtWidget"
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: Provider()) { entry in
      ThoughtView(entry: entry)
    }
    .configurationDisplayName("Thought of the Day")
    .description("Today's thought, in your chosen appearance.")
    .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
  }
}

@main
struct ThoughtBundle: WidgetBundle {
  var body: some Widget { ThoughtWidget() }
}

extension Color {
  init(hex: String) {
    let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
    var value: UInt64 = 0
    Scanner(string: cleaned).scanHexInt64(&value)
    let r, g, b: Double
    if cleaned.count == 6 {
      r = Double((value >> 16) & 0xff) / 255
      g = Double((value >> 8) & 0xff) / 255
      b = Double(value & 0xff) / 255
    } else {
      r = 0.24; g = 0.08; b = 0.13
    }
    self.init(red: r, green: g, blue: b)
  }
}
