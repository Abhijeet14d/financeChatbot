// Finance domain knowledge base
export const financeKnowledgeBase = [
  {
    title: "Investment Basics - Stocks",
    content: "Stocks represent ownership shares in a company. When you buy stocks, you become a shareholder and own a piece of that business. Stock prices fluctuate based on company performance, market conditions, and investor sentiment. Key metrics include P/E ratio (price-to-earnings), dividend yield, and market capitalization. Diversification across different stocks and sectors helps reduce risk. Consider your risk tolerance and investment timeline when choosing stocks.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["stocks", "investing", "basics", "equity"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Investment Basics - Bonds",
    content: "Bonds are debt securities where you lend money to governments or corporations in exchange for regular interest payments and return of principal at maturity. Bonds are generally considered safer than stocks but offer lower returns. Key factors include credit rating, duration, and yield. Government bonds are typically safest, while corporate bonds offer higher yields but more risk. Bond prices move inversely to interest rates.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["bonds", "investing", "fixed-income", "debt"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Personal Budgeting",
    content: "A budget is a plan for managing your income and expenses. Follow the 50-30-20 rule: 50% for needs (housing, food, utilities), 30% for wants (entertainment, dining out), and 20% for savings and debt repayment. Track your spending using apps or spreadsheets. Emergency fund should cover 3-6 months of expenses. Pay high-interest debt first. Automate savings to make it easier.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["budgeting", "personal-finance", "savings", "emergency-fund"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Credit Scores and Credit Cards",
    content: "Credit scores range from 300-850 and affect loan approvals and interest rates. Factors include payment history (35%), credit utilization (30%), length of credit history (15%), credit mix (10%), and new credit (10%). Keep credit utilization below 30%, ideally below 10%. Pay bills on time and in full. Don't close old credit cards as it reduces available credit. Check credit reports annually for errors.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["credit-score", "credit-cards", "debt", "credit-utilization"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Retirement Planning - 401(k) and IRA",
    content: "401(k) is employer-sponsored retirement plan with potential matching contributions. Traditional 401(k) uses pre-tax dollars; Roth 401(k) uses after-tax dollars. IRA (Individual Retirement Account) has higher investment flexibility. Traditional IRA is tax-deductible now, taxed in retirement. Roth IRA uses after-tax money, tax-free in retirement. Start early for compound growth. Contribute enough to get full employer match.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["retirement", "401k", "IRA", "compound-interest", "employer-match"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Insurance Types and Importance",
    content: "Health insurance covers medical expenses and is essential for financial protection. Life insurance provides money to beneficiaries if you die; term life is cheaper, whole life includes investment component. Auto insurance is legally required in most states. Homeowners/renters insurance protects property and provides liability coverage. Disability insurance replaces income if you cannot work. Choose appropriate coverage levels based on your situation.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["insurance", "health-insurance", "life-insurance", "auto-insurance", "protection"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Understanding Taxes - Basics",
    content: "Federal income tax is progressive with marginal tax rates. Standard deduction for 2024 is $14,600 (single) or $29,200 (married filing jointly). Common deductions include mortgage interest, charitable donations, and state/local taxes (up to $10,000). Tax-advantaged accounts like 401(k) and IRA reduce taxable income. Capital gains tax applies to investment profits; long-term rates are lower than short-term. Consider tax-loss harvesting to offset gains.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["taxes", "tax-deductions", "capital-gains", "tax-advantaged-accounts"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Real Estate Investment",
    content: "Real estate can be investment through direct property ownership or REITs (Real Estate Investment Trusts). Direct ownership provides rental income and potential appreciation but requires active management. REITs offer real estate exposure without property management, traded like stocks. Consider location, cash flow, cap rates, and market trends. Factor in costs like maintenance, taxes, insurance, and vacancies. Real estate can provide diversification and inflation hedge.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["real-estate", "REITs", "rental-income", "property-investment", "cap-rates"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Emergency Fund Planning",
    content: "Emergency fund should cover 3-6 months of living expenses, stored in easily accessible accounts like high-yield savings. Higher amount needed for irregular income or single-income households. Don't invest emergency funds in volatile assets. Use for true emergencies: job loss, medical bills, major repairs. Separate from other savings goals. Start with $1,000 if just beginning, then build to full amount. Replenish immediately after use.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["emergency-fund", "savings", "financial-security", "cash-reserves"],
      relevanceScore: 1.0
    }
  },
  {
    title: "Cryptocurrency Basics",
    content: "Cryptocurrency is digital currency using blockchain technology. Bitcoin is the first and largest cryptocurrency. Ethereum enables smart contracts and decentralized applications. Cryptocurrencies are highly volatile and speculative investments. Store in secure wallets, not exchanges. Dollar-cost averaging can reduce volatility impact. Only invest what you can afford to lose. Understand tax implications - crypto sales are taxable events. Research thoroughly before investing.",
    category: "finance",
    metadata: {
      source: "finance_education",
      tags: ["cryptocurrency", "bitcoin", "ethereum", "blockchain", "volatile-investment"],
      relevanceScore: 1.0
    }
  }
];

// Function to initialize finance knowledge base
export const initializeFinanceKnowledge = async () => {
  try {
    const { generateEmbedding } = await import('../services/aiService.js');
    const Knowledge = (await import('../models/KnowledgeModel.js')).default;
    
    console.log('Initializing finance knowledge base...');
    
    // Check if knowledge already exists
    const existingCount = await Knowledge.countDocuments();
    if (existingCount > 0) {
      console.log(`✅ Finance knowledge base already contains ${existingCount} items`);
      return true;
    }
    
    // Add each knowledge item to MongoDB
    for (const item of financeKnowledgeBase) {
      try {
        const embedding = await generateEmbedding(item.content);
        
        const knowledge = new Knowledge({
          title: item.title,
          content: item.content,
          category: item.category,
          embedding: embedding,
          metadata: item.metadata
        });
        
        await knowledge.save();
        console.log(`✅ Added: ${item.title}`);
      } catch (itemError) {
        console.warn(`⚠️ Failed to add ${item.title}:`, itemError.message);
      }
    }
    
    const finalCount = await Knowledge.countDocuments();
    console.log(`✅ Finance knowledge base initialized with ${finalCount} items`);
    return true;
  } catch (error) {
    console.error('Error initializing finance knowledge base:', error);
    return false;
  }
};
