import type { Story } from "@/lib/projects";

// Copied from the Bloom page of the Framer site (work in progress there too).
const framerImage = "https://framerusercontent.com/images/mjaK7YxNJldw705QvbJyyyW8NnI.jpg";

export const bloom: Story = {
  intro:
    "Bloom is a Web3 concept that lets people co-own NFTs they couldn't (or wouldn't) buy alone. Instead of one buyer taking on the full cost and risk of an NFT, users stake a percentage of its price into a shared pool, set the pool to public so anyone can join, or set it to private and invite people directly.",
  chapters: [
    {
      title: "Making investing a little less lonely",
      paragraphs: [
        "Buying an expensive NFT on your own can feel like a lot. You carry the full cost and the full risk, and there's nobody around to talk you out of it. I wanted Bloom to make that a little less lonely by letting people buy one together, without making the money side feel vague. The challenge was trust. If people are going to put money into something with others, they need to know what they're paying, what they'll own, and what happens if the group never comes together.",
        "I designed the flow around one person getting things started. They pick an NFT, choose how many players can join, set a minimum investment, and enter their own stake. Bloom then shows the share that stake would give them. In the example here, $540 towards a $1,350 pool works out to 40%. Everything is laid out once more before they confirm with Face ID, so there are no surprises after the money moves.",
        "From there, they invite people they trust and watch the pool fill as each person adds a stake. I also wanted the less exciting outcome to be clear from the start. Bloom holds each stake until the pool is full, and if it doesn't fill in time, everyone gets their money back. When it does fill, the money buys the NFT and each person owns a share that matches what they put in.",
      ],
      videos: [
        {
          src: "/videos/bloom-buying-together.mp4",
          poster: "/videos/bloom-buying-together.jpg",
          label:
            "Bloom prototype: staking a share in an NFT called The Dude, inviting three people, and owning it together once the pool fills",
          caption: "Buying together: set a stake, invite players and own a share",
        },
      ],
      sections: [
        {
          heading: "Letting go should be a group decision",
          paragraphs: [
            "Buying together is the exciting part. Selling is where things can get awkward. One person wants to take the profit, another wants to hold on, and nobody wants to find out that someone else made the call for them. I wanted anyone in the pool to be able to suggest a sale, while leaving the final decision with the group.",
            "I started the flow with an asking price. Before the vote opens, Bloom shows the marketplace fee, what the pool would receive, and what the person proposing the sale would take home. Everyone then gets a vote that carries the weight of their share, and the sale only goes ahead if players holding more than half of the pool say yes. Once the NFT sells, the money is split by share, and each person can see what they put in next to what they got back. I wanted the ending to feel as clear as the beginning.",
          ],
        },
        {
          heading: "Designing for Shared Ownership and Fair Exits",
          paragraphs: [
            "My approach was to separate ownership of the underlying NFT from each contributor's economic interest in the pool. Rather than allowing an individual to trigger the sale of the asset, I explored a controlled exit process that prioritised continuity for the remaining members while giving the departing contributor a fair way out.",
            "For the MVP, I proposed keeping the NFT intact within a dedicated, appropriately governed custody arrangement while maintaining an ownership ledger that recorded each member's contribution, percentage interest, and any subsequent changes. A mandatory pool agreement would establish the rules for valuation, exit windows, buyout priority, voting thresholds, fees, and dispute resolution before anyone committed funds. This would give contributors a shared understanding of their rights and responsibilities from the outset, rather than leaving critical decisions to be negotiated during a disagreement.",
            "The primary exit route would be a member buyout. When someone requested to leave, the remaining contributors would have a defined window to purchase their interest at a value determined by the pool's agreed valuation method. If the buyout failed, the departing member's interest could be offered to an eligible external buyer, provided the ownership structure supported such a transfer. Selling the whole NFT would stay a separate decision, made by a vote of the group rather than triggered by one person leaving. Where a buyout occurred, payment and the transfer of the departing member's economic interest would need to happen together, reducing the risk of either party being left exposed.",
          ],
          video: {
            src: "/videos/bloom-selling-together.mp4",
            poster: "/videos/bloom-selling-together.jpg",
            label:
              "Bloom prototype: leaving a pool by offering a 40% share to the other players first, then selling it to an outside buyer",
            caption: "Leaving a pool: see your price, ask the players, then sell your share",
          },
        },
        {
          heading: "Balancing Product Simplicity with Financial Complexity",
          paragraphs: [
            "One of the most important decisions was keeping the initial solution practical. Rather than introducing freely tradable fractional NFT tokens immediately, I favoured a simpler contractual ownership model supported by auditable records and a clearly defined pool agreement. This would reduce the technical complexity of the MVP while leaving room for more sophisticated on-chain fractional ownership as the product matured. It would also require specialist validation of the custody model, enforceability of member rights, and applicable legal and regulatory obligations before launch.",
            "The design principle behind the solution was straightforward: a contributor should have a fair exit without automatically jeopardising everyone else's investment. I also recognised that a voting mechanism alone could not guarantee a payout; the pool needed a realistic path to liquidity, whether through a member buyout, an external transfer, or an agreed liquidation process. By making these constraints explicit, the product could set more honest expectations about what members owned and what leaving the pool would involve.",
            "What I’m most proud of is that this feature pushed me to think beyond screens, flows, and interaction patterns. It required me to consider incentives, financial accountability, ownership rights, and human behaviour within a shared investment environment. The outcome was a more considered product direction built around transparency, fairness, and trust, with a foundation that could evolve from a straightforward MVP into a more sophisticated collaborative investment platform.",
          ],
          video: {
            src: "/videos/bloom-joining-a-pool.mp4",
            poster: "/videos/bloom-joining-a-pool.jpg",
            label:
              "Bloom prototype: joining a pool with $324 for a 24% share, opening a pool rule to see how it works, agreeing to the rules, then seeing the share on the ownership record",
            caption: "Joining a pool: see your share, read the rules in plain words, then agree and pay",
          },
        },
      ],
    },
    {
      kicker: "AI-Powered Investment Bots",
      title: "Making Crypto Investing More Intuitive Through AI",
      image: { src: framerImage, alt: "Bloom on a phone: AI-powered investment bots" },
      paragraphs: [
        "Investing in crypto can feel overwhelming, particularly for users who lack the time, experience, or technical knowledge to make sense of market movements and investment strategies. Between monitoring asset performance, understanding market signals, and deciding when to act, the process can quickly become demanding. For Bloom, I explored how AI could make this experience more approachable by introducing investment bots that allowed users to interact with their investment strategies conversationally, rather than relying entirely on complex dashboards and manual decision-making.",
        "The idea was to move beyond presenting users with data and give them a more intuitive way to understand and act on it. Instead of navigating multiple screens to interpret their portfolio or configure an investment strategy, users could communicate their intentions in natural language and receive contextual guidance from an AI-powered assistant. This created an opportunity to make investment management feel less technical without removing the visibility and control users needed when making financial decisions.",
      ],
      sections: [
        {
          heading: "Designing a Conversational Investment Experience",
          paragraphs: [
            "The central design challenge was determining how to translate a conversational request into an investment strategy users could understand, review, and manage. A chat interface alone would not solve the problem if users could not understand what the bot intended to do or how its actions might affect their investments.",
            "I approached the experience by treating conversation as the entry point, not the entire product. The bot needed to understand a user's intent, clarify ambiguous instructions, and translate requests into structured investment parameters. Users would then be able to review the proposed strategy, understand its conditions, and confirm the configuration before any consequential action took place. This helped bridge the gap between the simplicity of natural language and the precision required for financial products.",
            "For example, a user might want to automate a strategy around a particular digital asset without having to monitor the market constantly. Rather than exposing them immediately to technical configurations, the bot could guide them through the relevant parameters, explain the implications of their choices, and present a clear summary of the strategy before activation. The aim was to reduce unnecessary complexity while ensuring that users remained informed participants in the process.",
          ],
        },
        {
          heading: "Balancing Automation with User Control",
          paragraphs: [
            "One of the most important considerations was trust. Investment automation introduces a different level of responsibility because users are not simply consuming information; they may be authorising a system to act on their behalf. An experience that felt effortless but obscured its underlying logic could undermine confidence, particularly when financial outcomes were uncertain.",
            "To address this, I prioritised transparency and deliberate user control throughout the proposed experience. Users needed visibility into their active bots, configured strategies, investment allocations, and activity history. The interface also needed to distinguish between AI-generated suggestions and actions that had actually been executed. Where a request was ambiguous, the bot should ask for clarification rather than make assumptions. Where an action involved meaningful financial consequences, the user should have an opportunity to review and approve it.",
            "I also considered how the experience should communicate uncertainty. AI should not present market predictions as guarantees or imply that automation eliminates investment risk. Clear explanations, visible strategy conditions, and accessible controls for pausing or stopping a bot would help users understand both the value and the limitations of the feature.",
          ],
        },
        {
          heading: "Designing for Clarity, Not Just Intelligence",
          paragraphs: [
            "The broader design objective was to make Bloom's investment bots feel like a useful extension of the user's decision-making process, rather than an opaque system operating in the background. This meant considering the complete experience: from the first interaction and strategy configuration to ongoing monitoring, performance review, and intervention when a strategy no longer matched the user's intentions.",
            "I envisioned an experience where conversational interactions worked alongside structured dashboards, allowing users to move naturally between asking questions, reviewing their strategies, and understanding their investment activity. The conversational layer would make the product easier to approach, while the structured interface would provide the precision and accountability that financial decisions demand.",
            "The outcome I was working toward was a more accessible approach to crypto investment management, one that reduced the cognitive burden of configuring and monitoring strategies without compromising user agency. What made this feature particularly interesting to me as a designer was the need to balance two seemingly opposing qualities: the simplicity of conversation and the rigour of financial software.",
            "Ultimately, the experience reinforced an important principle in designing AI-powered products: intelligence alone does not create a good user experience. The real value lies in translating that intelligence into something people can understand, trust, and use confidently, especially when the decisions involved have tangible financial consequences.",
          ],
        },
      ],
    },
  ],
};
