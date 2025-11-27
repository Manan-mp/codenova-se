import { Code2, BookOpen, Accessibility, Zap, Users, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Landing() {
  const features = [
    {
      icon: Code2,
      title: "Multi-Language Support",
      description: "Write and execute code in Python, JavaScript, and C++ with syntax highlighting and real-time error detection.",
    },
    {
      icon: BookOpen,
      title: "Integrated Learning",
      description: "Access tutorials, documentation, and examples from trusted sources like MDN, GeeksforGeeks, and Stack Overflow.",
    },
    {
      icon: Accessibility,
      title: "Accessibility First",
      description: "WCAG-compliant design with dyslexia-friendly fonts, high-contrast themes, and full keyboard navigation.",
    },
    {
      icon: Zap,
      title: "AI-Powered Help",
      description: "Get instant explanations for errors, code suggestions, and contextual learning resources powered by AI.",
    },
    {
      icon: Users,
      title: "Beginner Friendly",
      description: "Designed for learners of all levels with simple UI, helpful tooltips, and guided coding assistance.",
    },
    {
      icon: Shield,
      title: "Safe Code Execution",
      description: "Execute your code securely in a sandboxed environment with detailed output and error messages.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Skip link for accessibility */}
      <a href="#main-content" className="skip-link" data-testid="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-8 w-8 text-primary" aria-hidden="true" />
            <span className="text-xl font-bold">CodeNova</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center py-16 md:py-24" aria-labelledby="hero-title">
          <h1
            id="hero-title"
            className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-primary/80 to-accent-foreground bg-clip-text text-transparent"
          >
            Code Without Barriers
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
            An inclusive, accessible code editor designed for learners of all abilities. 
            Write, run, and learn code with built-in tutorials and AI assistance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              className="text-lg px-8 py-6"
              data-testid="button-get-started"
            >
              Get Started Free
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              className="text-lg px-8 py-6"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-16" aria-labelledby="features-title">
          <h2 id="features-title" className="text-3xl font-bold text-center mb-12">
            Everything You Need to Learn Coding
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="hover-elevate transition-all duration-200"
                data-testid={`card-feature-${index}`}
              >
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Accessibility Highlight */}
        <section className="py-16 text-center" aria-labelledby="accessibility-title">
          <Card className="max-w-4xl mx-auto p-8 bg-gradient-to-br from-primary/5 to-accent/10">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <Accessibility className="h-8 w-8 text-primary" aria-hidden="true" />
              </div>
              <h2 id="accessibility-title" className="text-2xl md:text-3xl font-bold mb-4">
                Built for Everyone
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed mb-6">
                CodeNova follows WCAG 2.1 accessibility guidelines. Choose from dyslexia-friendly fonts, 
                high-contrast themes, adjustable text sizes, and full keyboard navigation. 
                Learning to code should be accessible to all.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <span className="px-4 py-2 bg-muted rounded-full text-sm font-medium">Screen Reader Support</span>
                <span className="px-4 py-2 bg-muted rounded-full text-sm font-medium">Keyboard Navigation</span>
                <span className="px-4 py-2 bg-muted rounded-full text-sm font-medium">High Contrast Modes</span>
                <span className="px-4 py-2 bg-muted rounded-full text-sm font-medium">OpenDyslexic Font</span>
              </div>
            </div>
          </Card>
        </section>

        {/* CTA Section */}
        <section className="py-16 text-center" aria-labelledby="cta-title">
          <h2 id="cta-title" className="text-3xl font-bold mb-6">
            Start Your Coding Journey Today
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join CodeNova and experience a coding environment that adapts to your needs. 
            No credit card required.
          </p>
          <Button
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            className="text-lg px-10 py-6"
            data-testid="button-cta-signup"
          >
            Create Free Account
          </Button>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 bg-card/50">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="flex items-center justify-center gap-2">
            <Code2 className="h-4 w-4" aria-hidden="true" />
            <span>CodeNova - An Inclusive Code Editor</span>
          </p>
          <p className="text-sm mt-2">
            Designed with accessibility in mind. Built for learners everywhere.
          </p>
        </div>
      </footer>
    </div>
  );
}
