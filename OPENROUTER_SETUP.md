# OpenRouter Setup Guide for EduProject SaaS

OpenRouter provides free access to powerful LLM models, making it perfect for our project generation service. This guide will help you set up OpenRouter for free LLM access.

## 🚀 Quick Setup

### 1. Create OpenRouter Account

1. Go to [openrouter.ai](https://openrouter.ai)
2. Click "Sign Up" or "Get Started"
3. Create account with email or GitHub
4. Verify your email if required

### 2. Get Your Free API Key

1. After logging in, go to [Keys](https://openrouter.ai/keys)
2. Click "Create Key"
3. Give it a name like "EduProject SaaS"
4. Copy the API key (starts with `sk-or-v1-...`)
5. **Save this key securely** - you won't see it again!

### 3. Configure Environment Variables

Add your OpenRouter API key to your environment file:

```bash
# In services/project-service/.env
OPENROUTER_API_KEY=sk-or-v1-your-actual-key-here
```

### 4. Understanding Free Models

OpenRouter offers several excellent free models. We're using the best one:

- **Model**: `meta-llama/llama-3.3-70b-instruct:free`
- **Provider**: Meta (via OpenRouter)
- **Parameters**: 70 billion (much more powerful than smaller models)
- **Cost**: Completely free
- **Capabilities**: Exceptional structured text generation, complex reasoning, multilingual support
- **Context**: 66k tokens (perfect for detailed project specifications)
- **Languages**: English, German, French, Italian, Portuguese, Hindi, Spanish, Thai

## 🎯 Why Llama 3.3 70B Instruct?

This model is exceptional for our project generation because:

- ✅ **Free**: No costs for API calls despite being a 70B parameter model
- ✅ **Powerful**: 70B parameters provide superior reasoning and creativity
- ✅ **Multilingual**: Supports 8 languages for international users
- ✅ **Structured**: Outstanding JSON generation and instruction following
- ✅ **Educational**: Excellent at creating detailed learning materials
- ✅ **Recent**: Latest Llama 3.3 with improved capabilities
- ✅ **Reliable**: Consistent, high-quality output

### 🌟 Other Excellent Free Options

If Llama 3.3 70B is unavailable, these are also fantastic free alternatives:

1. **Llama 4 Maverick (17B)**: `meta-llama/llama-4-maverick:free`
   - Multimodal (text + images)
   - 128k context, 400B total parameters (MoE)
   - Perfect for advanced project generation

2. **Llama 3.1 405B Instruct**: `meta-llama/llama-3.1-405b-instruct:free`
   - Massive 405B parameter model
   - GPT-4o level performance
   - Ultimate power for complex projects

3. **DeepSeek R1 Distill 70B**: `deepseek/r1-distill-llama-70b:free`
   - Advanced reasoning capabilities
   - Excellent for technical projects
   - High performance on coding tasks

## 🔧 Model Configuration

Our service is configured with:

```python
# Model settings optimized for project generation
model = "meta-llama/llama-3.3-70b-instruct:free"
temperature = 0.8  # Creative but consistent
max_tokens = 4000  # Enough for detailed projects
context_length = 66000  # 66k tokens for complex projects
```

### 🔄 Automatic Fallback Models

If the primary model is unavailable, the system automatically tries:

1. `meta-llama/llama-4-maverick:free` (17B MoE)
2. `meta-llama/llama-3.1-405b-instruct:free` (405B)
3. `deepseek/r1-distill-llama-70b:free` (70B)
4. `meta-llama/llama-3.3-8b-instruct:free` (8B lightweight)
5. Built-in fallback projects (offline mode)

## 📊 Usage Limits

OpenRouter free tier includes:

- **Rate Limits**: Generous for development and MVP
- **Daily Limits**: Sufficient for testing and small-scale usage
- **No Credit Card**: Required only for paid models
- **Monitoring**: Track usage in OpenRouter dashboard

## 🧪 Testing Your Setup

Run our test script to verify everything works:

```bash
cd services/project-service
python test_generation.py
```

Expected output:
```
🧪 Testing OpenAI Service...
📝 Generating projects with theme='AI/ML', difficulty='intermediate'...
✅ Generated 3 projects successfully!
```

## 🚨 Troubleshooting

### Common Issues:

1. **Invalid API Key Error**
   - Double-check your API key in `.env`
   - Ensure it starts with `sk-or-v1-`
   - No extra spaces or quotes

2. **Rate Limit Exceeded**
   - Wait a few minutes and try again
   - Check OpenRouter dashboard for limits
   - Consider upgrading if needed for production

3. **Model Not Found**
   - Verify model name: `meta-llama/llama-3.1-8b-instruct:free`
   - Check OpenRouter status page
   - Try alternative free models if needed

4. **Connection Errors**
   - Check internet connection
   - Verify OpenRouter service status
   - Try again in a few minutes

### Alternative Free Models:

If Llama 3.1 8B is unavailable, try these free alternatives:

```python
# Other excellent free options
"microsoft/wizardlm-2-8x22b:free"
"meta-llama/llama-3-8b-instruct:free" 
"mistralai/mistral-7b-instruct:free"
```

## 🔒 Security Best Practices

- ✅ Keep API keys in environment files (`.env`)
- ✅ Never commit API keys to version control
- ✅ Use different keys for development/production
- ✅ Monitor usage in OpenRouter dashboard
- ✅ Rotate keys periodically

## 📈 Scaling to Production

For production deployment:

1. **Monitor Usage**: Track API calls and costs
2. **Rate Limiting**: Implement proper rate limiting
3. **Caching**: Cache generated projects to reduce API calls
4. **Fallbacks**: Implement fallback models for reliability
5. **Monitoring**: Set up alerts for API failures

## 💡 Pro Tips

- **Prompt Engineering**: Our prompts are optimized for Llama 3.1
- **JSON Mode**: Works reliably with structured output
- **Context Length**: Use full 128k context for complex projects
- **Temperature**: 0.8 gives good creativity vs consistency balance
- **Batch Processing**: Generate multiple projects efficiently

## 🆘 Getting Help

- **OpenRouter Docs**: [docs.openrouter.ai](https://docs.openrouter.ai)
- **OpenRouter Discord**: Community support
- **Model Issues**: Check model-specific documentation
- **Billing Questions**: OpenRouter support team

---

🎉 **You're all set!** Your EduProject SaaS now has free, powerful AI project generation capabilities through OpenRouter.
