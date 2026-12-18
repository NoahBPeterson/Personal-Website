using System;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices.JavaScript;

namespace LoxWasm
{
    // Runs a Lox program in the browser and returns everything it printed.
    // csLox keeps its interpreter and error flags in private statics of its
    // Lox class, so each run resets them, then calls its private run(source).
    public static partial class Program
    {
        public static void Main() { }

        [JSExport]
        public static string Run(string source)
        {
            var lox = typeof(global::Lox.Lox);
            const BindingFlags statics = BindingFlags.NonPublic | BindingFlags.Static;
            lox.GetField("interpreter", statics).SetValue(null, new global::Lox.Interpreter());
            lox.GetField("hadError", statics).SetValue(null, false);
            lox.GetField("hadRuntimeError", statics).SetValue(null, false);

            var output = new StringWriter();
            var previous = Console.Out;
            Console.SetOut(output);
            try
            {
                lox.GetMethod("run", statics).Invoke(null, new object[] { source });
            }
            catch (TargetInvocationException e)
            {
                output.WriteLine("Error: " + (e.InnerException?.Message ?? e.Message));
            }
            finally
            {
                Console.SetOut(previous);
            }
            return output.ToString();
        }
    }
}
