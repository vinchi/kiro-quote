import express from 'express';
import { database } from '../database.js';

const router = express.Router();

// Get all options
router.get('/options', async (req, res) => {
  try {
    const options = await database.getAllOptions();
    res.json({ options });
  } catch (error) {
    console.error('Error fetching options:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Calculate quote
router.post('/calculate-quote', async (req, res) => {
  try {
    const { selected_options, page_count } = req.body;
    
    if (!selected_options || !Array.isArray(selected_options)) {
      return res.status(400).json({ error: 'selected_options is required and must be an array' });
    }
    
    if (!page_count || typeof page_count !== 'number') {
      return res.status(400).json({ error: 'page_count is required and must be a number' });
    }

    // Get selected options details
    const breakdown = [];
    let total_price = 0;

    for (const optionId of selected_options) {
      const option = await database.getOptionById(optionId);
      if (option) {
        breakdown.push({
          id: option.id,
          name: option.name,
          category: option.category,
          price: option.price
        });
        total_price += option.price;
      }
    }

    // Add page cost (additional pages beyond base)
    const pageOption = await database.getAllOptions().then(options => 
      options.find(opt => opt.category === 'page')
    );
    
    if (pageOption && page_count > 1) {
      const additionalPages = page_count - 1;
      const pageCost = pageOption.price * additionalPages;
      breakdown.push({
        id: pageOption.id,
        name: `추가 페이지 (${additionalPages}개)`,
        category: 'page',
        price: pageCost
      });
      total_price += pageCost;
    }

    res.json({ total_price, breakdown });
  } catch (error) {
    console.error('Error calculating quote:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save quote
router.post('/quotes', async (req, res) => {
  try {
    const { selected_options, total_price, user_email } = req.body;
    
    if (!selected_options || !total_price) {
      return res.status(400).json({ error: 'selected_options and total_price are required' });
    }

    const quoteId = await database.createQuote(
      JSON.stringify(selected_options),
      total_price,
      user_email
    );

    res.json({ quote_id: quoteId, success: true });
  } catch (error) {
    console.error('Error saving quote:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;